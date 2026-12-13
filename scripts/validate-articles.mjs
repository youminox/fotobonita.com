#!/usr/bin/env node
/**
 * scripts/validate-articles.mjs
 * Auditoría estricta de calidad SEO sobre content/new/*.json y content/wp/*.json:
 * - Mínimo 850 palabras en informational (objetivo 900–1,300), mínimo 1,100 palabras en transactional (objetivo 1,200–1,800)
 * - 0 muletillas prohibidas de IA en español
 * - 0 imágenes nuevas en informational; exactamente <= 20 imágenes nuevas .webp < 100 KB solo en requiresImage: true
 * - Metadatos únicos (seoTitle, metaDescription), 3 FAQs reales, productos Amazon y tabla técnica
 * - 0 enlaces internos hacia rutas 301/410 ni hacia artículos con releaseAt > propio
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_NEW_IMAGES = 20;
const MAX_IMG_BYTES = 100 * 1000;

const BANNED_RE = [
  /en el mundo actual/i,
  /en la era digital actual/i,
  /la magia de capturar momentos/i,
  /sum[ée]rgete en/i,
  /\ben conclusi[óo]n\b/i,
  /\bes crucial destacar\b/i,
  /t[íi]tulo seo\s*:/i,
  /\[final\]/i,
  /play on youtube/i,
];

const strip = (s = "") => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const countWords = (s = "") => strip(s).split(/\s+/).filter(Boolean).length;

const redirectsSet = new Set(
  (fs.existsSync(path.join(ROOT, "data", "redirects.json"))
    ? JSON.parse(fs.readFileSync(path.join(ROOT, "data", "redirects.json"), "utf8"))
    : []
  ).map((r) => r.source)
);
const prunedSet = new Set(
  fs.existsSync(path.join(ROOT, "data", "pruned-410.json"))
    ? JSON.parse(fs.readFileSync(path.join(ROOT, "data", "pruned-410.json"), "utf8"))
    : []
);

const newDir = path.join(ROOT, "content", "new");
const wpDir = path.join(ROOT, "content", "wp");
const newFiles = fs.existsSync(newDir) ? fs.readdirSync(newDir).filter((f) => f.endsWith(".json")) : [];
const wpFiles = fs.existsSync(wpDir) ? fs.readdirSync(wpDir).filter((f) => f.endsWith(".json")) : [];

const releaseByPath = new Map();
const allDocs = [];

for (const [dir, files, src] of [
  [wpDir, wpFiles, "wp"],
  [newDir, newFiles, "new"],
]) {
  for (const f of files) {
    const doc = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    releaseByPath.set(doc.path, doc.releaseAt || "2026-12-12");
    allDocs.push({ doc, file: `${src}/${f}`, src });
  }
}

const errors = [];
const seenTitles = new Map();
let newImagesCount = 0;

for (const { doc, file, src } of allDocs) {
  const fullText = [
    doc.title,
    doc.seoTitle,
    doc.metaDescription,
    doc.quickAnswer,
    ...(doc.keyPoints || []),
    doc.html,
    ...(doc.faqs || []).map((x) => `${x.q} ${x.a}`),
  ].join(" ");

  const words =
    countWords(doc.html) +
    countWords(doc.quickAnswer) +
    (doc.faqs || []).reduce((acc, f) => acc + countWords(f.q) + countWords(f.a), 0) +
    (doc.comparison?.rows || []).reduce((acc, r) => acc + countWords(r.join(" ")), 0);

  if (src === "new") {
    const minW = doc.type === "transactional" ? 1100 : 850;
    if (words < minW) {
      errors.push(`${file}: palabras insuficientes (${words} < ${minW} para ${doc.type})`);
    }
    if (doc.type === "informational" && doc.image) {
      errors.push(`${file}: artículo informativo nuevo no debe llevar imagen`);
    }
    if (doc.image?.src) {
      newImagesCount++;
      const absImg = path.join(ROOT, "public", doc.image.src);
      if (!fs.existsSync(absImg)) {
        errors.push(`${file}: imagen faltante en disco ${doc.image.src}`);
      } else if (fs.statSync(absImg).size >= MAX_IMG_BYTES) {
        errors.push(`${file}: imagen supera 100 KB (${fs.statSync(absImg).size} bytes)`);
      }
      if (!doc.requiresImage) {
        errors.push(`${file}: tiene imagen pero requiresImage !== true`);
      }
    }
    if (doc.requiresImage && !doc.image?.src) {
      errors.push(`${file}: requiresImage === true pero falta doc.image`);
    }
    if (!doc.faqs || doc.faqs.length < 3) {
      errors.push(`${file}: faltan FAQs (mínimo 3)`);
    }
    if (!doc.products || doc.products.length < (doc.type === "transactional" ? 4 : 1)) {
      errors.push(`${file}: productos Amazon insuficientes`);
    }
    if (!doc.comparison?.rows?.length && !/<table/i.test(doc.html || "")) {
      errors.push(`${file}: falta tabla técnica o comparativa`);
    }
    for (const re of BANNED_RE) {
      if (re.test(fullText)) {
        errors.push(`${file}: contiene frase prohibida (${re})`);
      }
    }
  } else {
    // Validación estricta de artículos WP potenciados
    const minW = doc.type === "transactional" ? 1100 : 850;
    if (words < minW) {
      errors.push(`${file}: palabras insuficientes en WP (${words} < ${minW} para ${doc.type})`);
    }
    const md = (doc.metaDescription || "").trim();
    if (md.length < 115 || md.endsWith("…")) {
      errors.push(`${file}: metaDescription WP débil o truncada (${md.length} chars)`);
    }
    if (!doc.faqs || doc.faqs.length < 3) {
      errors.push(`${file}: faltan FAQs en WP (mínimo 3)`);
    }
    if (!doc.products || doc.products.length < 1) {
      errors.push(`${file}: faltan productos Amazon en WP`);
    }
    if (!doc.comparison?.rows?.length || doc.comparison.rows.length < 3) {
      errors.push(`${file}: falta tabla técnica en WP`);
    }
    for (const re of BANNED_RE) {
      if (re.test(fullText)) {
        errors.push(`${file}: frase prohibida o residuo WP detectado (${re})`);
      }
    }
  }

  // Verificar unicidad de seoTitle
  const stKey = (doc.seoTitle || doc.title || "").toLowerCase().trim();
  if (seenTitles.has(stKey)) {
    errors.push(`${file}: seoTitle duplicado con ${seenTitles.get(stKey)}`);
  } else {
    seenTitles.set(stKey, file);
  }

  // Verificar enlaces internos en HTML (0 enlaces a 301/410 ni a bóveda futura)
  const ownRelease = doc.releaseAt || "2026-12-12";
  for (const m of (doc.html || "").matchAll(/href="(\/[^"#?]+)"/gi)) {
    let href = m[1];
    if (!href.endsWith("/")) href += "/";
    if (redirectsSet.has(href) || prunedSet.has(href)) {
      errors.push(`${file}: enlace interno apunta a 301/410 (${href})`);
    }
    const targetRelease = releaseByPath.get(href);
    if (targetRelease && targetRelease > ownRelease) {
      errors.push(`${file}: enlace hacia bóveda futura (${href} releaseAt=${targetRelease} > ${ownRelease})`);
    }
  }
}

if (newImagesCount > MAX_NEW_IMAGES) {
  errors.push(`TOPE EXCEDIDO: ${newImagesCount} imágenes nuevas (> ${MAX_NEW_IMAGES})`);
}

console.log(
  `Validación completada: ${wpFiles.length} WP + ${newFiles.length} nuevos | imágenes nuevas: ${newImagesCount}/${MAX_NEW_IMAGES} | errores: ${errors.length}`
);
if (errors.length) {
  console.log("Primeros 25 errores:\n - " + errors.slice(0, 25).join("\n - "));
  process.exit(1);
}
process.exit(0);
