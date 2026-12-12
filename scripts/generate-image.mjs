#!/usr/bin/env node
/**
 * scripts/generate-image.mjs
 * Pipeline de imágenes con TOPE ESTRICTO: "Generar: 20 imagenes en articulos transaccionales"
 * - Solo ítems de data/seo-plan.json con requiresImage === true
 * - Llama a la Edge Function fotobonita-images (gpt-image-2.5-flare · quality low · webp)
 * - Bloqueo local + servidor => nunca más de 20 llamadas exitosas
 * - sharp: 1200x675, .webp < 95 KB · registro anti-similitud en data/used-image-prompts.json
 * Uso: node scripts/generate-image.mjs --all | --slug <slug>
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_TOTAL_IMAGES = 20;
const MAX_BYTES = 95 * 1000;
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/fotobonita-images";
const OUT_DIR = path.join(ROOT, "public", "img", "articulos");
const LOG = path.join(ROOT, "data", "used-image-prompts.json");
const PLAN = path.join(ROOT, "data", "seo-plan.json");

const envPath = path.join(ROOT, ".env.local");
const env = Object.fromEntries(
  (fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "")
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const TOKEN = process.env.FB_IMG_TOKEN || env.FB_IMG_TOKEN;
if (!TOKEN) throw new Error("Falta FB_IMG_TOKEN en .env.local");

const log = fs.existsSync(LOG)
  ? JSON.parse(fs.readFileSync(LOG, "utf8"))
  : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };
const saveLog = () => fs.writeFileSync(LOG, JSON.stringify(log, null, 2));
const plan = fs.readFileSync(PLAN, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));

const SETTINGS = [
  "a sunlit oak café table beside a ceramic coffee cup and scattered white-bordered instant prints",
  "a bright Mediterranean terrace overlooking coastal rooftops at golden hour",
  "a linen-covered wedding guestbook table with kraft envelopes and warm fairy lights",
  "a cozy minimalist wooden desk next to a sunlit window with potted monstera leaves",
  "a picnic blanket on green grass in a city park with pastel travel journals",
  "a boutique hotel bed with crisp cream linen and a leather travel daypack",
  "a creative studio workbench with a linen photo album and decorative masking tape",
  "a rustic wooden balcony railing overlooking autumn trees in soft afternoon light",
  "a sunlit Scandinavian living room coffee table with hardcover photography books",
  "a sandy beach boardwalk bench with warm late-afternoon coastal sunlight",
  "a cheerful family dining table during a birthday celebration with natural window light",
  "a vintage wooden dresser next to a warm bedside lamp and framed square prints",
  "a bright conservatory garden table surrounded by terracotta pots and herbs",
  "a sunlit train window seat tray table during a scenic European trip",
  "a modern pastel bedroom shelf displaying white-bordered instant snapshots on twine",
  "an outdoor botanical garden stone bench under dappled morning sunlight",
  "a warm bakery wooden counter with fresh pastries and instant keepsake prints",
  "a cozy winter chalet wooden table beside a frosted window with warm interior light",
  "a bright craft corner table with archival sleeves, scissors, and colored pastel paper",
  "a sunlit riverside stone promenade parapet at soft blue-hour dusk",
];

const SETTINGS_ES = [
  "sobre una mesa de roble iluminada con copias instantáneas de margen blanco",
  "en una terraza mediterránea luminosa al atardecer",
  "en una mesa de libro de firmas de boda con luz cálida",
  "en un escritorio minimalista de madera junto a una ventana",
  "sobre una manta de picnic en un parque urbano soleado",
  "en una habitación de hotel boutique junto a una mochila de viaje",
  "en una mesa de estudio creativo junto a un álbum de lino",
  "junto a una barandilla de madera con luz suave de otoño",
  "en una mesa de salón escandinavo con libros de fotografía",
  "en un banco de madera junto al paseo marítimo al atardecer",
  "sobre una mesa familiar luminosa durante una celebración",
  "sobre una cómoda de madera con copias cuadradas instantáneas",
  "en una mesa de jardín botánico con luz natural difusa",
  "en la mesilla de un tren panorámico junto a la ventana",
  "en una estantería luminosa con fotos instantáneas colgadas",
  "en un banco de piedra de jardín con luz de mañana",
  "en una barra de madera cálida junto a recuerdos impresos",
  "en una mesa de cabaña de madera con luz interior acogedora",
  "en una mesa de manualidades con álbumes y fundas protectoras",
  "junto a un paseo fluvial al caer la tarde",
];

const LIGHT = [
  "soft morning window daylight",
  "warm golden-hour side light",
  "bright diffused overcast daylight",
  "gentle late-afternoon sunbeams",
  "clean editorial studio natural light",
];
const ANGLE = [
  "45-degree editorial tabletop angle",
  "overhead flat-lay composition",
  "eye-level close-up with shallow depth of field",
  "three-quarter lifestyle perspective",
];

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

function buildPrompt(item, attempt = 0) {
  const usedSigs = new Set(log.images.map((i) => i.signature));
  const usedSettings = new Set(log.images.map((i) => i.setting));
  let h = hash(item.slug) + attempt * 11;
  for (let k = 0; k < 400; k++, h++) {
    const idx = h % SETTINGS.length;
    const setting = SETTINGS[idx];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue;
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLE[(h >>> 5) % ANGLE.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject =
      item.imageSubject ||
      "a sleek modern pastel instant film camera and freshly developed white-bordered instant photographs";
    const prompt = `Editorial photograph of ${subject}, placed on ${setting}, ${angle}, ${light}`;
    const alt = `${item.imageAltBase || item.title} ${SETTINGS_ES[idx]}`;
    return { prompt, setting, light, angle, subject, signature, alt };
  }
  throw new Error("No quedan combinaciones visuales únicas");
}

async function compress(buf) {
  for (const q of [70, 62, 54, 46, 40, 35]) {
    const out = await sharp(buf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality: q, effort: 6 })
      .toBuffer();
    if (out.length < MAX_BYTES) return out;
  }
  return sharp(buf).resize(1000, 563, { fit: "cover" }).webp({ quality: 38 }).toBuffer();
}

async function generate(item) {
  const dest = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size < MAX_BYTES) {
    console.log("✓ ya existe", item.slug);
    return;
  }
  const done = fs.existsSync(OUT_DIR) ? fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length : 0;
  if (log.apiCalls >= MAX_TOTAL_IMAGES || done >= MAX_TOTAL_IMAGES) {
    throw new Error(`TOPE ALCANZADO: ${MAX_TOTAL_IMAGES} imágenes. Bloqueada cualquier llamada extra.`);
  }
  if (!item.requiresImage) throw new Error(`${item.slug} no tiene requiresImage: true`);
  const p = buildPrompt(item);
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", "x-fb-token": TOKEN },
    body: JSON.stringify({ slug: item.slug, prompt: p.prompt }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`API: ${j.error || r.status}`);
  log.apiCalls++;
  const out = await compress(Buffer.from(j.b64, "base64"));
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(dest, out);
  const meta = await sharp(out).metadata();
  log.images.push({
    slug: item.slug,
    ...p,
    model: j.model,
    quality: "low",
    bytes: out.length,
    w: meta.width,
    h: meta.height,
    createdAt: new Date().toISOString(),
  });
  saveLog();
  console.log(`✓ ${item.slug} · ${(out.length / 1024).toFixed(1)} KB · ${log.apiCalls}/${MAX_TOTAL_IMAGES}`);
}

const arg = process.argv.indexOf("--slug");
const targets =
  arg > -1
    ? plan.filter((i) => i.slug === process.argv[arg + 1])
    : process.argv.includes("--all")
      ? plan.filter((i) => i.requiresImage)
      : [];
if (!targets.length) {
  console.log("Uso: node scripts/generate-image.mjs --all | --slug <slug>");
  process.exit(1);
}
if (plan.filter((i) => i.requiresImage).length > MAX_TOTAL_IMAGES) {
  throw new Error(`El plan marca más de ${MAX_TOTAL_IMAGES} requiresImage`);
}

for (const t of targets) {
  try {
    await generate(t);
  } catch (e) {
    console.error("✗", t.slug, e.message);
    if (/TOPE|billing|quota|unauthorized|model/i.test(e.message)) break;
  }
}
