#!/usr/bin/env node
/**
 * scripts/parse-wp-xml.mjs
 * Migración quirúrgica del export WordPress de fotobonita.com (772 URLs: 767 posts + 5 páginas).
 * - Cruza cada URL con data/gsc-baseline.json (métricas reales 16m/3m).
 * - Clasifica cada URL en: keep_and_boost (200), change_url_301 (301), merge_301 (301), delete_prune (410 o 301 Hub).
 * - Limpia 100% de defectos HTML/títulos ([FINAL], Título SEO:, 2023, Play on YouTube, iframes, bloques relacionados rotos).
 * - Enriquece cada guía superviviente con veredicto rápido, puntos clave, tabla técnica real, productos Amazon y FAQs.
 * - Escribe data/wp-migration-decisions.json, data/redirects.json, data/pruned-410.json, data/wp-id-map.json,
 *   data/wp-migrated-urls.json y content/wp/<slug>.json.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://fotobonita.com";
const LAUNCH_DATE = "2026-12-12";

const xmlFile = fs.readdirSync(ROOT).find((f) => /\.WordPress\..*\.xml$/i.test(f));
if (!xmlFile) throw new Error("No se encontró el export *.WordPress.*.xml en la raíz");
const rawXml = fs.readFileSync(path.join(ROOT, xmlFile), "utf8");
const gscBaseline = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "gsc-baseline.json"), "utf8"));
const gscPages = gscBaseline.pages || {};

// ---------- XML parser ligero para WXR ----------
const unCdata = (s = "") => s.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1").trim();
const getTag = (block, tag) => {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? unCdata(m[1]) : "";
};
const ENT = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…",
  ndash: "–", mdash: "—", laquo: "«", raquo: "»", rsquo: "’", lsquo: "‘",
  ldquo: "“", rdquo: "”", iexcl: "¡", iquest: "¿",
};
const decode = (s = "") =>
  s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    }
    return ENT[e.toLowerCase()] ?? m;
  });
const stripTags = (h = "") => decode(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const countWords = (h = "") => stripTags(h).split(/\s+/).filter(Boolean).length;
const norm = (s = "") =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const slugifyAnchor = (s = "") =>
  norm(s).replace(/\s+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64) || "seccion";
const pathOf = (url) => {
  try {
    const p = new URL(url, SITE).pathname;
    return p.endsWith("/") ? p : `${p}/`;
  } catch {
    return "/";
  }
};

function cleanTitle(raw) {
  let t = decode(raw || "").trim();
  t = t.replace(/^[`´'‘"“«]+/, "");
  t = t.replace(/^(¡\s*)?(por supuesto|claro)[!,.]?\s*/i, "");
  t = t.replace(/^(aqu[íi] tienes|te propongo|te presento)[^:]*:\s*/i, "");
  t = t.replace(/^(t[íi]tulo(\s+seo)?(\s+(sugerido|optimizado|propuesto))?|seo title|title|meta\s*t[íi]tulo)\s*:\s*/i, "");
  t = t.replace(/^["“«'`‘]+/, "").replace(/["”»'`’]+\s*$/, "");
  t = t.replace(/\s*\[final\]\s*/gi, " ");
  const dq = (t.match(/["“”]/g) || []).length;
  if (dq % 2) t = t.replace(/["“”]/g, "");
  const ga = (t.match(/«/g) || []).length;
  const gc = (t.match(/»/g) || []).length;
  if (ga !== gc) t = t.replace(/[«»]/g, "");
  t = t.replace(/¿\s+/g, "¿").replace(/\s+\?/g, "?");
  t = t.replace(/\s*(\(|\||–|-|\b)(en\s+|gu[íi]a\s+|del\s+)?20(1\d|2[0-5])\)?/gi, (m, sep, pre) => {
    if (pre && /gu[íi]a/i.test(pre)) return " | Guía";
    return " ";
  });
  t = t.replace(/\b202[0-5]\b/g, "");
  t = t.replace(/\s+([:,;.!?])/g, "$1").replace(/\s{2,}/g, " ").replace(/\s*[|:–-]\s*$/, "").trim();
  t = t.replace(/:\s*:/g, ":").replace(/\|\s*\|/g, "|").trim();
  return t;
}

function buildSeoTitle(clean, slug) {
  const customTitles = {
    "cual-es-el-tamano-de-las-fotos-polaroid": "Medidas Fotos Polaroid Exactas en mm y cm (i-Type, 600, Go)",
    "cual-es-la-diferencia-entre-la-instax-mini-9-y-11": "Instax Mini 9 vs Mini 11: Diferencias Reales y Cuál Conviene",
    "cuanto-se-tarda-en-revelar-una-instax": "¿Cuánto Tarda en Revelarse una Instax? Tiempo Exacto y Trucos",
    "cuantas-fotos-se-pueden-sacar-con-un-rollo": "¿Cuántas Fotos Tiene un Rollo 35mm, Instax y Polaroid?",
    "cuantas-fotos-tiene-un-cartucho-de-polaroid": "¿Cuántas Fotos Tiene un Cartucho Polaroid? (8 vs 10 Explicado)",
    "cuantas-fotos-tiene-un-rollo-de-instax": "¿Cuántas Fotos Trae un Cartucho Instax Mini, Square y Wide?",
    "cuantas-fotos-tiene-un-rollo-de-camara-instantanea": "¿Cuántas Fotos Trae un Rollo de Cámara Instantánea? Tabla",
    "como-tomar-instax-mini-de-noche": "Cómo Tomar Fotos con Instax Mini de Noche sin Que Salgan Negras",
    "por-que-las-fotos-de-mi-instax-salen-borrosas": "Por Qué Salen Borrosas las Fotos Instax: 7 Soluciones Reales",
    "que-pasa-si-abro-el-rollo-de-mi-instax": "¿Qué Pasa si Abro la Tapa del Cartucho Instax? Cómo Salvarlo",
    "polaroid-saca-fotos-quemadas-guia-rapida": "Polaroid Saca Fotos Quemadas o Blancas: Causas y Solución",
    "polaroid-atasca-el-papel-solucion-paso-a-paso": "Polaroid Atasca el Papel: Solución Paso a Paso sin Dañarla",
    "como-imprimir-fotos-estilo-polaroid": "Cómo Imprimir Fotos Estilo Polaroid desde el Celular (Guía)",
    "medidas-fotos-instantaneas-instax-polaroid-kodak": "Medidas de Fotos Instantáneas: Tabla Instax, Polaroid y ZINK",
    "instax-mini-11-vs-mini-12": "Instax Mini 11 vs Mini 12: Comparativa Real de Óptica y Uso",
  };
  if (customTitles[slug]) return customTitles[slug];
  if (clean.length <= 60) return clean;
  for (const sep of [":", " – ", " - ", " | ", "?"]) {
    const i = clean.indexOf(sep);
    if (i >= 28 && i <= 60) return clean.slice(0, sep === "?" ? i + 1 : i).trim();
  }
  const cut = clean.slice(0, 58);
  return cut.slice(0, Math.max(28, cut.lastIndexOf(" "))).replace(/[,:;–-]\s*$/, "").trim();
}

function buildMetaDescription(quickAnswer, title) {
  let d = stripTags(quickAnswer || title).replace(/\b202[0-5]\b/g, "actual");
  if (d.length < 95) d = `${d} Guía técnica con medidas exactas, compatibilidad de películas y consejos prácticos en FotoBonita.`;
  if (d.length <= 155) return d;
  const cut = d.slice(0, 152);
  return `${cut.slice(0, Math.max(100, cut.lastIndexOf(" "))).replace(/[,:;]$/, "")}…`;
}

// Parse all items
const itemBlocks = rawXml.match(/<item>[\s\S]*?<\/item>/g) || [];
const attachments = new Map();
const wpItems = [];

for (const block of itemBlocks) {
  const postType = getTag(block, "wp:post_type");
  const status = getTag(block, "wp:status");
  const id = getTag(block, "wp:post_id");
  if (postType === "attachment") {
    const attUrl = getTag(block, "wp:attachment_url");
    if (id && attUrl) attachments.set(id, attUrl);
    continue;
  }
  if ((postType !== "post" && postType !== "page") || status !== "publish") continue;

  const title = getTag(block, "title");
  const link = getTag(block, "link");
  const slug = getTag(block, "wp:post_name");
  const postDate = getTag(block, "wp:post_date").slice(0, 10) || "2024-05-26";
  const content = getTag(block, "content:encoded");
  const catMatch = block.match(/<category domain="category" nicename="([^"]+)"/i);
  const category = postType === "page" ? "_page" : catMatch ? catMatch[1] : "curiosidades";

  let thumbId = "";
  const pmRegex = /<wp:postmeta>[\s\S]*?<wp:meta_key>([\s\S]*?)<\/wp:meta_key>[\s\S]*?<wp:meta_value>([\s\S]*?)<\/wp:meta_value>[\s\S]*?<\/wp:postmeta>/g;
  let pm;
  while ((pm = pmRegex.exec(block))) {
    if (unCdata(pm[1]) === "_thumbnail_id") {
      thumbId = unCdata(pm[2]);
      break;
    }
  }
  const oldPath = pathOf(link);
  const gsc = gscPages[oldPath] || { clicks16m: 0, impressions16m: 0, ctr16m: 0, position16m: 0, clicks3m: 0, impressions3m: 0 };

  wpItems.push({
    id,
    postType,
    category,
    slug,
    oldPath,
    title,
    postDate,
    content,
    wpThumbUrl: thumbId ? attachments.get(thumbId) || "" : "",
    ...gsc,
  });
}

console.log(`Parsed XML: ${wpItems.length} published posts+pages (${attachments.size} attachments)`);

// ---------- Reglas de clasificación quirúrgica (772 URLs) ----------
const OFF_TOPIC_KW = [
  "megapixel", "reflex", "profesional", "epson", "fotocopia", "camara-rapida",
  "grabar-una-camara", "modo-programado", "significa-la-p", "camara-digital",
  "aplicacion-para-arreglar", "cargar-la-bateria-de-mi-camara-sin-el-cargador",
  "dejo-cargando-la-bateria", "camara-o-un-celular", "fotografia-de-rollo-y-una-digital",
  "mejor-camara-para-tomar-fotos", "que-camara-de-fotos-me-compro",
  "empezar-con-la-fotografia", "comprar-si-soy-principiante", "marca-de-camaras-son-buenas",
  "tipo-de-camara-es-recomendable", "donde-es-mejor-comprar-una-camara",
  "cuantos-anos-puede-durar-una-camara", "cuanto-dura-la-carga-de-una-camara",
  "configurar-la-impresora", "impresora-se-necesita-para-imprimir",
  "impresora-se-usa-para-el-papel", "impresora-necesito-para-imprimir",
  "caro-es-revelar-fotos", "cobran-por-revelar-fotos",
];

const CUR_GENERIC_ZERO_PRUNE = new Set([
  "como-hacer-para-que-las-fotos-salgan-nitidas",
  "como-hacer-para-que-no-se-danen-las-fotos",
  "como-hacer-que-las-fotos-no-se-vean-borrosas",
  "como-hacer-que-las-fotos-salgan-mas-claras",
  "como-puedo-hacer-para-que-mis-fotos-salgan-bien",
  "como-saber-si-la-bateria-de-la-camara-esta-cargada",
  "como-sacar-buenas-fotos-rapido",
  "como-sacar-fotos-sin-que-salgan-borrosas",
  "por-que-las-fotos-salen-desenfocadas",
  "por-que-se-ve-borrosa-la-camara",
  "que-hacer-para-que-las-fotos-no-se-vean-borrosas",
]);

const CUR_CHANGE_MAP = {
  "donde-puedo-imprimir-fotos-como-polaroid": "/impresoras-portatiles/como-imprimir-fotos-estilo-polaroid/",
  "que-tamano-tienen-las-fotos-de-una-camara-instantanea": "/peliculas-y-papel/medidas-fotos-instantaneas-instax-polaroid-kodak/",
  "que-diferencia-hay-entre-la-camara-instax-mini-11-y-12": "/camaras-instax/instax-mini-11-vs-mini-12/",
  "que-tan-buena-es-polaroid": "/camaras-polaroid/vale-la-pena-comprar-camara-polaroid/",
  "cual-es-la-mejor-marca-de-papel-fotografico": "/peliculas-y-papel/mejores-marcas-papel-fotografico-instantaneo/",
  "que-instax-mini-es-mejor": "/camaras-instax/que-instax-mini-comprar/",
  "que-papel-usa-la-instax-mini-11": "/peliculas-y-papel/que-pelicula-usa-instax-mini-11/",
  "que-papel-le-sirve-a-la-instax-mini-12": "/peliculas-y-papel/que-pelicula-usa-instax-mini-12/",
  "que-tipo-de-pelicula-utiliza-la-camara-instax-mini-evo": "/peliculas-y-papel/que-pelicula-usa-instax-mini-evo/",
  "que-incluye-la-camara-instax-mini-12": "/camaras-instax/instax-mini-12-opinion-que-incluye/",
  "que-incluye-la-camara-instax-mini-11": "/camaras-instax/instax-mini-11-caracteristicas-que-incluye/",
  "cuanto-valen-las-camaras-instax-mini-11": "/camaras-instax/precio-instax-mini-11-vale-la-pena/",
  "cuantos-modelos-de-instax-hay": "/camaras-instax/todos-los-modelos-fujifilm-instax/",
  "que-marca-es-mejor-en-mini-camaras-instantaneas": "/camaras-instax/mejor-marca-mini-camaras-instantaneas/",
  "cual-es-la-instax-mas-actual": "/camaras-instax/cual-es-la-instax-mas-nueva/",
  "como-hacer-que-tus-fotos-parezcan-polaroid": "/impresoras-portatiles/como-hacer-fotos-estilo-polaroid-desde-celular/",
  "como-hacer-mis-fotos-en-polaroid": "/camaras-polaroid/guia-principiantes-como-hacer-fotos-polaroid/",
};

const CUR_MERGE_MAP = {
  // Cartuchos Polaroid
  "cuantas-fotos-se-pueden-hacer-con-una-camara-polaroid": "/curiosidades/cuantas-fotos-tiene-un-cartucho-de-polaroid/",
  "cuantas-fotos-tiene-un-rollo-de-polaroid": "/curiosidades/cuantas-fotos-tiene-un-cartucho-de-polaroid/",
  "cuantas-fotos-saca-una-camara-polaroid": "/curiosidades/cuantas-fotos-tiene-un-cartucho-de-polaroid/",
  // Rollo cámara instantánea
  "cuantas-fotos-tiene-una-camara-instantanea": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-camara-instantanea/",
  "cuantas-fotos-trae-el-rollo-de-la-camara-instantanea": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-camara-instantanea/",
  "cuantas-fotos-puede-tomar-una-camara-instantanea": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-camara-instantanea/",
  "cuantos-cartuchos-trae-la-camara-instantanea": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-camara-instantanea/",
  // Rollo 35mm / carrete
  "cuantas-fotos-da-un-rollo": "/curiosidades/cuantas-fotos-se-pueden-sacar-con-un-rollo/",
  "cuantas-fotos-se-pueden-tomar-con-un-rollo-fotografico": "/curiosidades/cuantas-fotos-se-pueden-sacar-con-un-rollo/",
  "cuanto-dura-un-carrete-de-fotos": "/curiosidades/cuantas-fotos-se-pueden-sacar-con-un-rollo/",
  // Cartucho Instax
  "cuantas-fotos-trae-el-cartucho-de-instax": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-instax/",
  "cuantas-fotos-toma-la-instax-mini": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-instax/",
  "cuantas-fotos-saca-la-instax-mini-12": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-instax/",
  "cuantos-disparos-tiene-una-instax-mini-11": "/curiosidades/cuantas-fotos-tiene-un-rollo-de-instax/",
  // Tiempo de revelado Instax
  "cuanto-tiempo-tarda-en-revelarse-una-instax": "/curiosidades/cuanto-se-tarda-en-revelar-una-instax/",
  "cuanto-tarda-en-revelar-instax": "/curiosidades/cuanto-se-tarda-en-revelar-una-instax/",
  // Cómo son y funcionan fotos Polaroid
  "como-salen-las-fotos-polaroid": "/curiosidades/como-son-las-fotos-polaroid/",
  "como-se-llama-las-fotos-polaroid": "/curiosidades/como-son-las-fotos-polaroid/",
  "que-quiere-decir-fotos-polaroid": "/curiosidades/como-son-las-fotos-polaroid/",
  "que-es-una-camara-polaroid": "/curiosidades/como-son-las-fotos-polaroid/",
  "como-funciona-una-camara-instantanea-polaroid": "/curiosidades/como-son-las-fotos-polaroid/",
  "que-usan-las-camaras-polaroid": "/curiosidades/como-son-las-fotos-polaroid/",
  // Qué son / cómo funcionan fotos y cámaras instantáneas
  "como-se-llama-la-camara-que-saca-las-fotos-al-instante": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-se-llaman-las-camaras-que-toman-fotos-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-se-le-dicen-a-las-fotos-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-se-llama-la-camara-de-revelado-instantaneo": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-se-llama-la-camara-que-imprime-las-fotos": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-se-llama-la-camara-que-saca-fotos-instantaneamente": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-se-llama-la-maquina-que-saca-fotos-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "que-camara-toma-fotografias-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "que-estilo-de-camara-imprime-fotografias-inmediatamente": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "que-trae-la-camara-instantanea": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-imprimen-las-camaras-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-funciona-la-camara-de-fotografias-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-funciona-la-camara-instantanea": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-funcionan-las-camaras-de-fotos-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-salen-las-fotos-de-camara-instantanea": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  "como-salen-las-fotos-instantaneas": "/curiosidades/cuales-son-las-fotos-instantaneas/",
  // Nombres del papel fotográfico instantáneo y Polaroid
  "como-se-llaman-los-cartuchos-para-camara-instantanea": "/curiosidades/como-se-llama-el-papel-para-camara-instantanea/",
  "como-se-llama-el-rollo-de-fotos-instantaneas": "/curiosidades/como-se-llama-el-papel-para-camara-instantanea/",
  "como-se-llama-el-papel-donde-se-imprimen-las-fotos": "/curiosidades/como-se-llama-el-papel-para-camara-instantanea/",
  "como-se-llama-el-papel-que-se-usa-para-tomar-fotos": "/curiosidades/como-se-llama-el-papel-para-camara-instantanea/",
  "como-se-llama-el-papel-de-camara-instax": "/curiosidades/como-se-llama-el-papel-para-camara-instantanea/",
  "como-se-llama-el-rollo-de-la-camara-instax": "/curiosidades/como-se-llama-el-papel-para-camara-instantanea/",
  "como-se-llama-el-papel-para-fotos-polaroid": "/curiosidades/que-tipo-de-papel-son-las-fotos-polaroid/",
  "que-papel-se-utiliza-para-fotos-polaroid": "/curiosidades/que-tipo-de-papel-son-las-fotos-polaroid/",
  "que-tipo-de-papel-se-usa-para-fotos-polaroid": "/curiosidades/que-tipo-de-papel-son-las-fotos-polaroid/",
  // Cartucho Instax y fallos Instax
  "como-va-el-cartucho-de-la-instax": "/curiosidades/como-se-pone-el-cartucho-de-instax/",
  "por-que-mi-camara-instax-parpadea-y-no-toma-fotos": "/curiosidades/que-pasa-si-la-instax-mini-11-parpadea/",
  "que-significa-la-luz-roja-en-la-camara-instax": "/curiosidades/que-pasa-si-la-instax-mini-11-parpadea/",
  "que-pasa-cuando-la-instax-no-toma-fotos-2": "/curiosidades/por-que-no-salen-las-fotos-de-mi-instax/",
  "que-pasa-cuando-la-instax-no-toma-fotos": "/curiosidades/por-que-no-salen-las-fotos-de-mi-instax/",
  // Última Instax
  "cual-es-el-ultimo-modelo-de-instax": "/camaras-instax/cual-es-la-instax-mas-nueva/",
  "cual-es-la-camara-mas-reciente-de-instax": "/camaras-instax/cual-es-la-instax-mas-nueva/",
  "cuando-sale-la-instax-mini-12": "/camaras-instax/instax-mini-12-opinion-que-incluye/",
  // Cámara dañada y duplicado borrosas
  "como-saber-si-mi-camara-instantanea-ya-no-sirve": "/curiosidades/como-saber-si-mi-instax-esta-danada/",
  "que-hacer-para-que-las-fotos-no-se-vean-borrosas-2": "/curiosidades/por-que-las-fotos-de-mi-instax-salen-borrosas/",
};

// Pre-resolver familias de problemas-y-soluciones
const PYS_FAMILIES = [
  "polaroid-atasca-el-papel-",
  "polaroid-el-flash-no-funciona-",
  "polaroid-las-fotos-no-salen-",
  "polaroid-las-fotos-se-doblan-",
  "polaroid-marca-error-",
  "polaroid-no-carga-",
  "polaroid-no-imprime-",
  "polaroid-saca-fotos-borrosas-",
  "polaroid-saca-fotos-oscuras-",
  "polaroid-saca-fotos-quemadas-",
  "instax-mini-no-imprime-",
];

const pysPosts = wpItems.filter((x) => x.category === "problemas-y-soluciones");
const pysWinners = new Map(); // pref -> winner item
const pysDecisionByPath = new Map();

for (const pref of PYS_FAMILIES) {
  const fam = pysPosts
    .filter((x) => x.slug.startsWith(pref))
    .sort((a, b) => b.clicks16m - a.clicks16m || b.impressions16m - a.impressions16m || a.slug.length - b.slug.length);
  if (!fam.length) continue;
  const winner = fam[0];
  pysWinners.set(pref, winner);
  const isCleanMove = winner.clicks16m === 0 && winner.impressions16m < 10;
  const targetPath = isCleanMove ? "/guias-y-soluciones/instax-mini-no-imprime-soluciones/" : winner.oldPath;
  pysDecisionByPath.set(winner.oldPath, {
    action: isCleanMove ? "change_url_301" : "keep_and_boost",
    targetPath,
    reason: isCleanMove ? "consolidacion-instax-silo-soluciones" : "ganadora-familia-problemas-gsc",
  });
  for (const clone of fam.slice(1)) {
    pysDecisionByPath.set(clone.oldPath, {
      action: "merge_301",
      targetPath,
      reason: `fusion-clon-familia-${pref.slice(0, -1)}`,
    });
  }
}

const TRUCOS_KEEP = new Set([
  "como-tomar-instax-mini-de-noche",
  "como-tomar-polaroid-en-exteriores",
  "como-tomar-instax-mini-en-interiores",
  "como-tomar-polaroid-con-poca-luz",
  "como-evitar-que-tus-fotos-instantaneas-se-arruinen-con-el-tiempo",
  "como-tomar-polaroid-de-noche",
  "como-tomar-instax-mini-en-exteriores",
  "como-tomar-polaroid-en-interiores",
  "recomendaciones-para-tomar-fotos-instantaneas-en-la-playa",
  "como-tomar-fotos-instantaneas-con-ninos",
  "como-tomar-polaroid-para-viajes",
  "como-tomar-instax-mini-en-eventos",
  "como-tomar-polaroid-en-bodas",
  "como-tomar-polaroid-en-cumpleanos",
  "trucos-para-que-tus-fotos-instantaneas-no-salgan-borrosas",
  "consejos-para-mejorar-la-calidad-de-tus-fotos-instantaneas",
  "como-lograr-una-buena-exposicion-con-tu-camara-instantanea",
  "tips-para-encuadrar-mejor-con-una-camara-instantanea",
  "consejos-para-usar-camaras-instantaneas-en-fiestas-infantiles",
]);

const ACCESORIOS_KEEP = new Set([
  "como-elegir-los-mejores-papel-fotografico-para-instax-mini",
  "guia-de-compra-de-papel-fotografico-compatibles-con-camaras-instantaneas",
  "como-elegir-los-mejores-fundas-para-proteger-tu-camara",
  "como-elegir-los-mejores-fundas-para-instax-mini",
  "guia-de-compra-de-papel-fotografico-para-camaras-polaroid",
  "pinzas-y-cuerdas-para-colgar-fotos-instantaneas",
  "tipos-de-papel-fotografico-para-camaras-instantaneas",
  "accesorios-creativos-para-tus-fotos-instantaneas",
  "accesorios-imprescindibles-para-tu-camara-polaroid",
  "adhesivos-decorativos-para-fotos-de-camara-instantanea",
]);

const ACCESORIOS_CHANGE = {
  "como-elegir-los-mejores-albumes-de-fotos-para-instax-mini": "/albumes-y-accesorios/mejores-albumes-fotos-instax-mini/",
  "como-elegir-los-mejores-albumes-de-fotos-para-camaras-polaroid": "/albumes-y-accesorios/mejores-albumes-fotos-polaroid/",
  "como-elegir-los-mejores-albumes-de-fotos-para-camaras-instantaneas-fujifilm": "/albumes-y-accesorios/mejores-albumes-camaras-fujifilm/",
  "como-elegir-los-mejores-albumes-de-fotos-para-camaras-kodak-instantaneas": "/albumes-y-accesorios/mejores-albumes-camaras-kodak-instantaneas/",
  "como-elegir-los-mejores-albumes-de-fotos-para-fotos-cuadradas": "/albumes-y-accesorios/mejores-albumes-fotos-cuadradas-square/",
  "como-elegir-los-mejores-fundas-para-camaras-polaroid": "/albumes-y-accesorios/mejores-fundas-camaras-polaroid/",
  "como-elegir-los-mejores-fundas-para-camaras-instantaneas-fujifilm": "/albumes-y-accesorios/mejores-fundas-camaras-fujifilm-instax/",
  "como-elegir-los-mejores-fundas-para-camaras-kodak-instantaneas": "/albumes-y-accesorios/mejores-fundas-camaras-kodak-instantaneas/",
  "como-elegir-los-mejores-fundas-para-fotos-cuadradas": "/albumes-y-accesorios/mejores-fundas-instax-square/",
  "guia-de-compra-de-papel-fotografico-para-instax-mini": "/peliculas-y-papel/guia-compra-pelicula-instax-mini/",
  "guia-de-compra-de-papel-fotografico-para-camaras-kodak-instantaneas": "/peliculas-y-papel/guia-compra-papel-kodak-zink-4pass/",
  "guia-de-compra-de-papel-fotografico-para-camaras-instantaneas-fujifilm": "/peliculas-y-papel/guia-compra-pelicula-fujifilm-instax/",
  "guia-de-compra-de-papel-fotografico-para-fotos-cuadradas": "/peliculas-y-papel/guia-compra-pelicula-fotos-cuadradas-square/",
};

const INSP_KEEP = new Set([
  "como-hacer-un-diario-visual-con-fotos-instantaneas",
  "ideas-creativas-con-fotos-instantaneas-para-cumpleanos",
  "ideas-creativas-con-fotos-instantaneas-para-bodas",
  "ideas-creativas-con-fotos-instantaneas-para-habitaciones-juveniles",
  "ideas-de-albumes-personalizados-para-tus-fotos-instantaneas",
  "ideas-romanticas-con-fotos-instantaneas-en-pareja",
  "inspiracion-para-fotos-instantaneas-en-blanco-y-negro",
]);

function mapTrucoMergeTarget(slug) {
  const isInstax = slug.includes("instax") || slug.includes("fujifilm");
  const isPolaroid = slug.includes("polaroid");
  if (slug.includes("de-noche")) return isPolaroid ? "/trucos/como-tomar-polaroid-de-noche/" : "/trucos/como-tomar-instax-mini-de-noche/";
  if (slug.includes("con-poca-luz")) return isInstax ? "/trucos/como-tomar-instax-mini-de-noche/" : "/trucos/como-tomar-polaroid-con-poca-luz/";
  if (slug.includes("en-exteriores")) return isPolaroid ? "/trucos/como-tomar-polaroid-en-exteriores/" : "/trucos/como-tomar-instax-mini-en-exteriores/";
  if (slug.includes("en-interiores")) return isPolaroid ? "/trucos/como-tomar-polaroid-en-interiores/" : "/trucos/como-tomar-instax-mini-en-interiores/";
  if (slug.includes("en-bodas")) return "/trucos/como-tomar-polaroid-en-bodas/";
  if (slug.includes("en-cumpleanos")) return "/trucos/como-tomar-polaroid-en-cumpleanos/";
  if (slug.includes("en-eventos") || slug.includes("en-navidad")) return "/trucos/como-tomar-instax-mini-en-eventos/";
  if (slug.includes("para-viajes")) return "/trucos/como-tomar-polaroid-para-viajes/";
  if (slug.includes("con-ninos")) return "/trucos/como-tomar-fotos-instantaneas-con-ninos/";
  return "/trucos/consejos-para-mejorar-la-calidad-de-tus-fotos-instantaneas/";
}

function mapAccesorioMergeTarget(slug) {
  if (slug.includes("albumes-de-fotos")) {
    if (slug.includes("instax-mini")) return "/albumes-y-accesorios/mejores-albumes-fotos-instax-mini/";
    if (slug.includes("polaroid")) return "/albumes-y-accesorios/mejores-albumes-fotos-polaroid/";
    if (slug.includes("fujifilm")) return "/albumes-y-accesorios/mejores-albumes-camaras-fujifilm/";
    if (slug.includes("kodak")) return "/albumes-y-accesorios/mejores-albumes-camaras-kodak-instantaneas/";
    if (slug.includes("cuadradas")) return "/albumes-y-accesorios/mejores-albumes-fotos-cuadradas-square/";
    return "/albumes-y-accesorios/mejores-albumes-fotos-instax-mini/";
  }
  if (slug.includes("fundas") || slug.includes("estuches")) {
    if (slug.includes("instax-mini")) return "/accesorios/como-elegir-los-mejores-fundas-para-instax-mini/";
    if (slug.includes("polaroid")) return "/albumes-y-accesorios/mejores-fundas-camaras-polaroid/";
    if (slug.includes("fujifilm")) return "/albumes-y-accesorios/mejores-fundas-camaras-fujifilm-instax/";
    if (slug.includes("kodak")) return "/albumes-y-accesorios/mejores-fundas-camaras-kodak-instantaneas/";
    if (slug.includes("cuadradas")) return "/albumes-y-accesorios/mejores-fundas-instax-square/";
    return "/accesorios/como-elegir-los-mejores-fundas-para-proteger-tu-camara/";
  }
  if (slug.includes("papel-fotografico")) {
    if (slug.includes("instax-mini")) return "/accesorios/como-elegir-los-mejores-papel-fotografico-para-instax-mini/";
    if (slug.includes("polaroid")) return "/accesorios/guia-de-compra-de-papel-fotografico-para-camaras-polaroid/";
    if (slug.includes("kodak")) return "/peliculas-y-papel/guia-compra-papel-kodak-zink-4pass/";
    if (slug.includes("fujifilm")) return "/peliculas-y-papel/guia-compra-pelicula-fujifilm-instax/";
    if (slug.includes("cuadradas")) return "/peliculas-y-papel/guia-compra-pelicula-fotos-cuadradas-square/";
    return "/accesorios/guia-de-compra-de-papel-fotografico-compatibles-con-camaras-instantaneas/";
  }
  if (slug.includes("cintas-y-pinzas") || slug.includes("marcos-decorativos")) {
    return "/accesorios/pinzas-y-cuerdas-para-colgar-fotos-instantaneas/";
  }
  if (slug.includes("pegatinas")) {
    return "/accesorios/adhesivos-decorativos-para-fotos-de-camara-instantanea/";
  }
  return "/accesorios/accesorios-creativos-para-tus-fotos-instantaneas/";
}

function mapInspMergeTarget(slug) {
  if (slug.includes("boda")) return "/inspiracion/ideas-creativas-con-fotos-instantaneas-para-bodas/";
  if (slug.includes("cumpleano") || slug.includes("fiesta") || slug.includes("evento")) return "/inspiracion/ideas-creativas-con-fotos-instantaneas-para-cumpleanos/";
  if (slug.includes("cuarto") || slug.includes("habitacion") || slug.includes("oficina") || slug.includes("mural") || slug.includes("pared")) {
    return "/inspiracion/ideas-creativas-con-fotos-instantaneas-para-habitaciones-juveniles/";
  }
  if (slug.includes("pareja") || slug.includes("regal")) return "/inspiracion/ideas-romanticas-con-fotos-instantaneas-en-pareja/";
  if (slug.includes("viaje") || slug.includes("album")) return "/inspiracion/ideas-de-albumes-personalizados-para-tus-fotos-instantaneas/";
  return "/inspiracion/como-hacer-un-diario-visual-con-fotos-instantaneas/";
}

const decisions = [];
const byOldPath = new Map();

for (const item of wpItems) {
  let action = "keep_and_boost";
  let targetPath = item.oldPath;
  let httpStatus = 200;
  let reason = "url-ganadora-conservada";

  if (item.postType === "page") {
    if (item.slug === "privacy-policy") {
      action = "change_url_301";
      targetPath = "/politica-de-privacidad/";
      httpStatus = 301;
      reason = "normalizacion-legal-espanol";
    } else {
      action = "keep_and_boost";
      targetPath = item.oldPath;
      httpStatus = 200;
      reason = "pagina-institucional-conservada";
    }
  } else if (item.category === "problemas-y-soluciones") {
    if (pysDecisionByPath.has(item.oldPath)) {
      const d = pysDecisionByPath.get(item.oldPath);
      action = d.action;
      targetPath = d.targetPath;
      httpStatus = action === "keep_and_boost" ? 200 : 301;
      reason = d.reason;
    } else if (item.slug.startsWith("polaroid-no-responde-al-presionar-el-boton-")) {
      action = "delete_prune";
      targetPath = null;
      httpStatus = 410;
      reason = "clon-programatico-0-impresiones";
    } else if (
      item.clicks16m > 0 ||
      item.impressions16m >= 10 ||
      item.slug === "la-tapa-de-mi-camara-instantanea-no-cierra-como-arreglarlo" ||
      item.slug === "mi-camara-instax-no-responde-guia-de-soluciones"
    ) {
      action = "keep_and_boost";
      targetPath = item.oldPath;
      httpStatus = 200;
      reason = "guia-averias-unica-con-traccion";
    } else {
      action = "merge_301";
      httpStatus = 301;
      if (item.slug.includes("papel-atascado")) {
        targetPath = pysWinners.get("polaroid-atasca-el-papel-").oldPath;
      } else if (item.slug.includes("flash")) {
        targetPath = pysWinners.get("polaroid-el-flash-no-funciona-").oldPath;
      } else if (item.slug.includes("oscuras")) {
        targetPath = pysWinners.get("polaroid-saca-fotos-oscuras-").oldPath;
      } else if (item.slug.includes("no-imprime")) {
        targetPath = pysWinners.get("polaroid-no-imprime-").oldPath;
      } else {
        targetPath = "/problemas-y-soluciones/errores-frecuentes-de-funcionamiento-en-camaras-polaroid/";
      }
      reason = "fusion-duplicado-problemas";
    }
  } else if (item.category === "curiosidades") {
    const isOffTopic = OFF_TOPIC_KW.some((k) => item.slug.includes(k));
    if (isOffTopic || CUR_GENERIC_ZERO_PRUNE.has(item.slug)) {
      action = "delete_prune";
      targetPath = null;
      httpStatus = 410;
      reason = isOffTopic ? "poda-off-topic-dslr-oficina" : "poda-thin-content-generico-0-impr";
    } else if (CUR_MERGE_MAP[item.slug]) {
      action = "merge_301";
      targetPath = CUR_MERGE_MAP[item.slug];
      httpStatus = 301;
      reason = "fusion-canibalizacion-curiosidades";
    } else if (CUR_CHANGE_MAP[item.slug]) {
      action = "change_url_301";
      targetPath = CUR_CHANGE_MAP[item.slug];
      httpStatus = 301;
      reason = "reubicacion-silo-transaccional-tecnico";
    } else {
      action = "keep_and_boost";
      targetPath = item.oldPath;
      httpStatus = 200;
      reason = "url-curiosidades-ganadora-o-unica";
    }
  } else if (item.category === "trucos") {
    const s = item.slug;
    if ((s.includes("disparos-con-camara-instantanea") || s.includes("capturar-momentos-con-camara-instantanea")) && item.impressions16m === 0) {
      action = "delete_prune";
      targetPath = null;
      httpStatus = 410;
      reason = "poda-slug-agramatical-0-impr";
    } else if (TRUCOS_KEEP.has(s) || (item.clicks16m > 0 && s.startsWith("como-tomar-")) || s.startsWith("como-tomar-instax-mini-") || s.startsWith("como-tomar-polaroid-")) {
      action = "keep_and_boost";
      targetPath = item.oldPath;
      httpStatus = 200;
      reason = "guia-trucos-escenario-principal";
    } else if (
      item.clicks16m > 0 ||
      item.impressions16m >= 5 ||
      s.startsWith("trucos-para-instax-mini-") ||
      s.startsWith("errores-al-usar-instax-mini-") ||
      s.startsWith("trucos-para-polaroid-") ||
      s.startsWith("errores-al-usar-polaroid-")
    ) {
      action = "merge_301";
      targetPath = mapTrucoMergeTarget(s);
      httpStatus = 301;
      reason = "fusion-matriz-trucos-errores";
    } else {
      action = "delete_prune";
      targetPath = item.impressions16m > 0 ? "/trucos/" : null;
      httpStatus = item.impressions16m > 0 ? 301 : 410;
      reason = item.impressions16m > 0 ? "poda-trucos-micro-impr-a-hub" : "poda-clon-combinatorio-0-impr";
    }
  } else if (item.category === "accesorios") {
    const s = item.slug;
    const isNonsense =
      ["cargadores-compatibles", "baterias-portatiles", "kits-de-limpieza", "tripodes-pequenos"].some((a) => s.includes(a)) &&
      ["organizar-tus-fotos", "fotos-cuadradas", "proteger-tu-camara", "llevar-a-eventos"].some((b) => s.includes(b));

    if (ACCESORIOS_KEEP.has(s)) {
      action = "keep_and_boost";
      targetPath = item.oldPath;
      httpStatus = 200;
      reason = "accesorios-con-traccion-o-pilar";
    } else if (isNonsense) {
      action = "delete_prune";
      targetPath = null;
      httpStatus = 410;
      reason = "poda-cruce-combinatorio-sin-sentido";
    } else if (ACCESORIOS_CHANGE[s]) {
      action = "change_url_301";
      targetPath = ACCESORIOS_CHANGE[s];
      httpStatus = 301;
      reason = "limpieza-slug-y-silo-accesorios";
    } else if (
      ["albumes-de-fotos", "fundas", "estuches", "papel-fotografico", "marcos-decorativos", "pegatinas", "cintas-y-pinzas"].some((k) => s.includes(k)) &&
      ["instax-mini", "polaroid", "fujifilm", "kodak", "fotos-cuadradas"].some((b) => s.includes(b))
    ) {
      action = "merge_301";
      targetPath = mapAccesorioMergeTarget(s);
      httpStatus = 301;
      reason = "fusion-duplicado-accesorios";
    } else {
      action = "delete_prune";
      targetPath = item.impressions16m > 0 ? "/albumes-y-accesorios/" : null;
      httpStatus = item.impressions16m > 0 ? 301 : 410;
      reason = item.impressions16m > 0 ? "poda-accesorios-micro-impr-a-hub" : "poda-accesorios-combinatorio-0-impr";
    }
  } else if (item.category === "inspiracion") {
    if (INSP_KEEP.has(item.slug)) {
      action = "keep_and_boost";
      targetPath = item.oldPath;
      httpStatus = 200;
      reason = "pilar-inspiracion-creativa";
    } else if (item.impressions16m > 0) {
      action = "merge_301";
      targetPath = mapInspMergeTarget(item.slug);
      httpStatus = 301;
      reason = "fusion-variante-inspiracion";
    } else {
      action = "delete_prune";
      targetPath = null;
      httpStatus = 410;
      reason = "poda-clon-inspiracion-0-impr";
    }
  }

  const dec = {
    id: item.id,
    postType: item.postType,
    oldCategory: item.category,
    oldPath: item.oldPath,
    action,
    httpStatus,
    targetPath,
    reason,
    clicks16m: item.clicks16m,
    impressions16m: item.impressions16m,
    clicks3m: item.clicks3m,
    impressions3m: item.impressions3m,
    originalTitle: item.title,
  };
  decisions.push(dec);
  byOldPath.set(item.oldPath, dec);
}

// Aplanar cualquier posible cadena 301 (A -> B -> C => A -> C)
const redirectMap = new Map();
for (const d of decisions) {
  if (d.httpStatus === 301 && d.targetPath) redirectMap.set(d.oldPath, d.targetPath);
}
function resolveFinal(p, seen = new Set()) {
  if (!redirectMap.has(p) || seen.has(p)) return p;
  seen.add(p);
  return resolveFinal(redirectMap.get(p), seen);
}
for (const d of decisions) {
  if (d.httpStatus === 301 && d.targetPath) {
    d.targetPath = resolveFinal(d.targetPath);
  }
}

// Verificar que todo destino 301 existe como página activa, post superviviente o hub
const activeFinalPaths = new Set([
  "/",
  "/aviso-legal/",
  "/hola-hablamos/",
  "/politica-de-cookies/",
  "/politica-de-privacidad/",
  "/sobre-nosotros/",
  "/terminos-y-condiciones/",
  "/aviso-de-afiliados/",
  "/camaras-instax/",
  "/camaras-polaroid/",
  "/impresoras-portatiles/",
  "/peliculas-y-papel/",
  "/camaras-infantiles-y-eventos/",
  "/albumes-y-accesorios/",
  "/guias-y-soluciones/",
  "/curiosidades/",
  "/problemas-y-soluciones/",
  "/trucos/",
  "/accesorios/",
  "/inspiracion/",
]);

const survivors = [];
const donorsByTarget = new Map();

for (const d of decisions) {
  if (d.action === "keep_and_boost" || d.action === "change_url_301") {
    activeFinalPaths.add(d.targetPath);
    if (d.postType === "post") survivors.push(d);
  }
}
for (const d of decisions) {
  if (d.action === "merge_301" && d.targetPath) {
    if (!activeFinalPaths.has(d.targetPath)) {
      throw new Error(`Destino 301 inexistente: ${d.oldPath} -> ${d.targetPath}`);
    }
    const arr = donorsByTarget.get(d.targetPath) || [];
    arr.push(d);
    donorsByTarget.set(d.targetPath, arr);
  }
}

// ---------- Enriquecimiento contextual de productos Amazon y tablas técnicas ----------
function selectProductsForArticle(slug, title, category) {
  const hay = norm(`${slug} ${title} ${category}`);
  if (hay.includes("impresora") || hay.includes("imprimir") || hay.includes("parezcan polaroid")) {
    return [
      { id: "instax-mini-link-3", role: "Mejor impresora instantánea portátil" },
      { id: "canon-selphy-qx20", role: "Máxima calidad sublimación 4PASS" },
      { id: "polaroid-hi-print-2", role: "Copias adhesivas estilo retro" },
    ];
  }
  if (hay.includes("polaroid")) {
    if (hay.includes("papel") || hay.includes("cartucho") || hay.includes("rollo") || hay.includes("tamano") || hay.includes("medida")) {
      return [
        { id: "polaroid-film-itype-doble", role: "Pack ahorro Polaroid i-Type (16 fotos)" },
        { id: "polaroid-film-600-color", role: "Película Polaroid 600 con batería integrada" },
        { id: "polaroid-now-gen2", role: "Cámara Polaroid Now Gen 2 USB-C" },
      ];
    }
    return [
      { id: "polaroid-now-gen2", role: "Polaroid Now Gen 2 (enfoque automático)" },
      { id: "polaroid-film-itype-doble", role: "Pack doble película Polaroid i-Type" },
      { id: "polaroid-go-gen2", role: "Alternativa ultracompacta Polaroid Go Gen 2" },
    ];
  }
  if (hay.includes("instax") || hay.includes("fujifilm")) {
    if (hay.includes("evo")) {
      return [
        { id: "instax-mini-evo", role: "Fujifilm Instax Mini Evo (híbrida con pantalla)" },
        { id: "instax-mini-film-40", role: "Pack ahorro 40 fotos Instax Mini" },
        { id: "funda-instax-mini-evo", role: "Funda protectora a medida Mini Evo" },
      ];
    }
    if (hay.includes("square") || hay.includes("cuadrada")) {
      return [
        { id: "instax-sq1", role: "Fujifilm Instax Square SQ1" },
        { id: "instax-square-film-20", role: "Pack 20 fotos Instax Square (72×86 mm)" },
        { id: "album-instax-square", role: "Álbum 64 fotos formato Square" },
      ];
    }
    if (hay.includes("papel") || hay.includes("cartucho") || hay.includes("rollo") || hay.includes("pelicula")) {
      return [
        { id: "instax-mini-film-40", role: "Pack ahorro 40 fotos Instax Mini (mejor €/foto)" },
        { id: "instax-mini-film-20", role: "Pack doble 20 fotos Instax Mini" },
        { id: "instax-mini-12", role: "Cámara Fujifilm Instax Mini 12" },
      ];
    }
    return [
      { id: "instax-mini-12", role: "Fujifilm Instax Mini 12 (exposición automática)" },
      { id: "instax-mini-film-40", role: "Pack ahorro 40 fotos Instax Mini" },
      { id: "album-instax-mini-128", role: "Álbum protector 128 fotos Instax Mini" },
    ];
  }
  if (hay.includes("kodak")) {
    return [
      { id: "kodak-mini-shot-3-retro", role: "Kodak Mini Shot 3 Retro 4PASS" },
      { id: "kodak-cartucho-4pass-60", role: "Recambio Kodak 4PASS 60 fotos (laminadas)" },
      { id: "kodak-printomatic", role: "Kodak Printomatic con papel ZINK" },
    ];
  }
  if (hay.includes("desechable") || hay.includes("35mm") || hay.includes("carrete")) {
    return [
      { id: "kodak-funsaver-27", role: "Kodak FunSaver 27 exposiciones (ISO 800)" },
      { id: "fujifilm-quicksnap-27", role: "Fujifilm QuickSnap Flash 400 (27 fotos)" },
      { id: "instax-mini-12", role: "Alternativa instantánea sin laboratorio" },
    ];
  }
  if (hay.includes("album") || hay.includes("funda") || hay.includes("pinzas") || hay.includes("adhesiv") || hay.includes("guardar") || hay.includes("cuidar")) {
    return [
      { id: "album-instax-mini-128", role: "Álbum 128 fotos libre de ácido (54×86 mm)" },
      { id: "funda-instax-mini-12", role: "Funda rígida con correa ajustable" },
      { id: "kit-pinzas-luces-led", role: "Guirnalda LED + 50 pinzas de madera" },
    ];
  }
  return [
    { id: "instax-mini-12", role: "Fujifilm Instax Mini 12 (equilibrio calidad/precio)" },
    { id: "instax-mini-film-40", role: "Pack ahorro 40 películas Instax Mini" },
    { id: "polaroid-now-gen2", role: "Polaroid Now Gen 2 formato clásico cuadrado" },
  ];
}

function buildTechTable(slug, title) {
  const hay = norm(`${slug} ${title}`);
  if (hay.includes("tamano") || hay.includes("medida")) {
    return {
      columns: ["Formato", "Tamaño total (mm)", "Área imagen (mm)", "Fotos/cartucho", "Costo aprox./foto"],
      rows: [
        ["Instax Mini", "54 × 86 mm", "46 × 62 mm", "10 fotos", "0,75 – 0,95 € / $0.80"],
        ["Instax Square", "72 × 86 mm", "62 × 62 mm", "10 fotos", "0,95 – 1,15 € / $1.00"],
        ["Instax Wide", "108 × 86 mm", "99 × 62 mm", "10 fotos", "0,95 – 1,20 € / $1.05"],
        ["Polaroid i-Type / 600", "88 × 107 mm", "79 × 79 mm", "8 fotos", "1,85 – 2,25 € / $2.00"],
        ["Polaroid Go", "53,9 × 66,6 mm", "47 × 46 mm", "8 fotos (pack 16)", "1,15 – 1,35 € / $1.25"],
        ["Papel ZINK 2×3\"", "50 × 76 mm", "50 × 76 mm", "10 hojas/paquete", "0,45 – 0,60 € / $0.50"],
      ],
    };
  }
  if (hay.includes("cartucho") || hay.includes("rollo") || hay.includes("cuantas fotos")) {
    return {
      columns: ["Sistema / Película", "Fotos por cartucho", "Batería en cartucho", "Tiempo revelado", "ISO nativo"],
      rows: [
        ["Fujifilm Instax Mini", "10 fotos", "No (cámara usa AA/USB)", "90 segundos", "ISO 800"],
        ["Fujifilm Instax Square / Wide", "10 fotos", "No", "90 segundos", "ISO 800"],
        ["Polaroid i-Type", "8 fotos", "No (cámara USB-C)", "10 – 15 minutos", "ISO 640"],
        ["Polaroid 600 / SX-70", "8 fotos", "Sí (integrada)", "10 – 15 minutos", "ISO 640 / 160"],
        ["Carrete 35mm / Desechable", "24, 27 o 36 fotos", "No", "Laboratorio C-41", "ISO 200 – 800"],
      ],
    };
  }
  if (hay.includes("mini 9") || hay.includes("mini 11") || hay.includes("mini 12")) {
    return {
      columns: ["Característica", "Instax Mini 9", "Instax Mini 11", "Instax Mini 12"],
      rows: [
        ["Exposición automática", "Manual (dial 4 modos)", "Sí (automática)", "Sí (automática mejorada)"],
        ["Corrección paralaje selfie", "Lente accesorio externo", "Tira del barril", "Giro de lente + ajuste paralaje"],
        ["Distancia mínima macro", "35 cm (con accesorio)", "30 – 50 cm", "30 – 50 cm"],
        ["Película compatible", "Instax Mini (54×86 mm)", "Instax Mini (54×86 mm)", "Instax Mini (54×86 mm)"],
        ["Batería", "2 pilas AA alcalinas", "2 pilas AA alcalinas", "2 pilas AA alcalinas"],
      ],
    };
  }
  if (hay.includes("revelar") || hay.includes("revelado")) {
    return {
      columns: ["Película", "Inicio de imagen", "Revelado completo", "Temperatura ideal", "Agitar foto"],
      rows: [
        ["Instax Mini / Square / Wide", "15 – 25 segundos", "90 segundos", "15 °C – 28 °C", "No (nunca agitar)"],
        ["Polaroid i-Type / 600 Color", "2 – 3 minutos", "10 – 15 minutos", "13 °C – 28 °C", "No (proteger de luz)"],
        ["Polaroid B&N (i-Type / 600)", "1 – 2 minutos", "5 – 10 minutos", "13 °C – 28 °C", "No"],
        ["ZINK / Sublimación 4PASS", "Instantáneo", "0 segundos (seca)", "10 °C – 35 °C", "No aplica"],
      ],
    };
  }
  if (hay.includes("polaroid") && (hay.includes("atasca") || hay.includes("quemad") || hay.includes("borros") || hay.includes("oscur") || hay.includes("error") || hay.includes("flash") || hay.includes("carga") || hay.includes("imprime") || hay.includes("salen"))) {
    return {
      columns: ["Síntoma detectado", "Causa más probable", "Solución inmediata", "Prevención clave"],
      rows: [
        ["Foto blanca o quemada", "Exceso de luz directa o rodillos sucios", "Activa compensación -EV y limpia rodillos", "Evita disparar contra sol fuerte"],
        ["Foto muy oscura", "Sujeto fuera del alcance del flash (> 2,5 m)", "Acércate a 1,2 – 2 m y activa flash", "Usa flash incluso en interiores claros"],
        ["Papel atascado", "Batería baja o cartucho mal asentado", "Carga al 100 % USB-C y retira en oscuridad", "No fuerces la lengüeta de salida"],
        ["Foto borrosa", "Distancia menor a 55 cm o vibración", "Respeta distancia mínima (0,55 m)", "Sujeta con ambas manos al disparar"],
      ],
    };
  }
  return {
    columns: ["Parámetro técnico", "Instax Mini (Fujifilm)", "Polaroid i-Type", "Impresora portátil (4PASS/ZINK)"],
    rows: [
      ["Formato físico", "54 × 86 mm", "88 × 107 mm", "50 × 76 mm / 76 × 76 mm"],
      ["Fotos por cartucho", "10 copias", "8 copias", "10 a 30 hojas según modelo"],
      ["Costo medio por foto", "0,80 € / $0.85", "2,00 € / $2.10", "0,40 – 0,60 € / $0.45"],
      ["Ventaja principal", "Fiabilidad y revelado en 90 s", "Estética vintage y gran tamaño", "Eliges y editas desde el móvil"],
    ],
  };
}

// ---------- Limpieza HTML de posts WP ----------
const AI_PREAMBLE = /^(¡?\s*por supuesto|claro[,!]|aqu[íi] tienes|a continuaci[óo]n|espero que este|t[íi]tulo seo|meta ?descripci[óo]n|palabra clave)/i;

function cleanWpHtml(rawHtml, itemPath) {
  let h = (rawHtml || "").replace(/\r/g, "");
  h = h.replace(/<!--[\s\S]*?-->/g, "");
  h = h.replace(/<\/?article[^>]*>/gi, "");
  // Eliminar todos los contenedores de YouTube incrustados por el antiguo plugin
  h = h.replace(/(<br\s*\/?>\s*)?<div[^>]*id=['"]video-container['"][\s\S]*?<\/noscript>\s*<\/div>(\s*<br\s*\/?>)?/gi, "");
  h = h.replace(/<div[^>]*class=['"][^'"]*image-video-plugin[^'"]*['"][\s\S]*?<\/div>/gi, "");
  h = h.replace(/<noscript>[\s\S]*?<\/noscript>/gi, "");
  h = h.replace(/<iframe[\s\S]*?<\/iframe>/gi, "");
  h = h.replace(/<script[\s\S]*?<\/script>/gi, "");
  // Eliminar shortcodes y bloques viejos de "Quizás también te interese"
  h = h.replace(/(<p[^>]*>\s*)?\[aib_post_related[^\]]*\](\s*<\/p>)?/gi, "");
  h = h.replace(/\[\/?[a-z_][\w-]*(\s[^\]]*)?\]/gi, "");
  h = h.replace(/<(p|div|aside)[^>]*>[\s\S]*?Quiz[áa]s tambi[ée]n te interese[\s\S]*?<\/\1>/gi, "");
  h = h.replace(/<p[^>]*>[\s\S]*?Play on YouTube[\s\S]*?<\/p>/gi, "");
  // Normalizar etiquetas y atributos
  h = h.replace(/<(\/?)b>/gi, "<$1strong>").replace(/<(\/?)i>/gi, "<$1em>");
  h = h.replace(/<h1([^>]*)>/gi, "<h2$1>").replace(/<\/h1>/gi, "</h2>");
  h = h.replace(/\s(class|style|id|data-[\w-]+|width|height|align)=("[^"]*"|'[^']*')/gi, "");
  h = h.replace(/<img[^>]*>/gi, "");
  h = h.replace(/<span>([\s\S]*?)<\/span>/gi, "$1");
  // Limpiar enlaces internos apuntando a rutas podadas/redirigidas
  h = h.replace(/<a\s+([^>]*?)href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/gi, (m, pre, href, post, label) => {
    if (/youtube\.com|youtu\.be/i.test(href)) return "";
    if (/amzn\.to|amazon\./i.test(href)) {
      const cleanHref = href.replace(/tag=[^&]+/gi, "tag=charlielingan-21");
      return `<a href="${cleanHref}" rel="nofollow sponsored noopener" target="_blank">${label}</a>`;
    }
    try {
      const u = new URL(href, SITE);
      if (u.hostname === "fotobonita.com" || u.hostname === "www.fotobonita.com") {
        let target = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
        target = resolveFinal(target);
        if (target === itemPath || !activeFinalPaths.has(target)) return label;
        return `<a href="${target}">${label}</a>`;
      }
      return `<a href="${href}" rel="noopener noreferrer" target="_blank">${label}</a>`;
    } catch {
      return label;
    }
  });
  // Quitar años vencidos en texto introductorio y muletillas de IA
  h = h.replace(/\ben esta gu[íi]a del 202[0-5]\b/gi, "en esta guía actualizada");
  h = h.replace(/\bdel 202[0-4]\b/gi, "actual");
  h = h.replace(/\ben 202[0-4]\b/gi, "actualmente");
  h = h.replace(/\b2023\b/g, "actual");
  h = h.replace(/<p>([\s\S]*?)<\/p>/gi, (m, inner) => (AI_PREAMBLE.test(stripTags(inner)) ? "" : m));
  h = h.replace(/^\s*<h2>\s*Introducci[óo]n[^<]*<\/h2>/i, "");
  h = h.replace(/<(h[23])>([\s\S]*?)<\/\1>/gi, (m, tg, inner) => `<${tg}>${cleanTitle(stripTags(inner))}</${tg}>`);
  for (let k = 0; k < 3; k++) {
    h = h.replace(/<p>\s*(<br\s*\/?>|&nbsp;|\s)*\s*<\/p>/gi, "").replace(/<div>\s*<\/div>/gi, "");
  }
  h = h.replace(/<\/?div>/gi, "").trim();

  // Añadir anclas #id a H2 y extraer TOC
  const toc = [];
  const usedIds = new Set();
  h = h.replace(/<h2>([\s\S]*?)<\/h2>/gi, (m, inner) => {
    const text = stripTags(inner);
    if (!text) return "";
    let id = slugifyAnchor(text);
    let n = 2;
    while (usedIds.has(id)) id = `${slugifyAnchor(text)}-${n++}`;
    usedIds.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${text}</h2>`;
  });

  return { html: h, toc };
}

function extractFirstParagraph(html, fallbackTitle) {
  const matches = [...html.matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => stripTags(m[1])).filter((p) => p.length >= 60);
  const first = matches[0] || `Guía completa y verificada sobre ${fallbackTitle.toLowerCase()} con especificaciones reales de película, compatibilidad y consejos prácticos.`;
  const words = first.split(/\s+/);
  return words.length > 60 ? `${words.slice(0, 56).join(" ")}…` : first;
}

function buildKeyPoints(toc, title) {
  const pts = toc.slice(0, 4).map((t) => t.text);
  if (pts.length >= 3) return pts;
  return [
    `Compatibilidad verificada y medidas exactas relacionadas con ${title.toLowerCase()}.`,
    "Consejos prácticos de exposición, revelado y cuidado para no desperdiciar película.",
    "Comparativa directa de modelos y packs ahorro disponibles en Amazon España y USA.",
  ];
}

function buildFaqs(title, slug) {
  const hay = norm(`${slug} ${title}`);
  if (hay.includes("polaroid")) {
    return [
      {
        q: "¿Cuántas fotos trae cada cartucho actual de Polaroid?",
        a: "Todos los cartuchos modernos Polaroid i-Type, 600, SX-70 y Polaroid Go incluyen 8 exposiciones por paquete (los packs dobles de Polaroid Go contienen 2 cartuchos de 8 = 16 fotos).",
      },
      {
        q: "¿Debo agitar una foto Polaroid para que se revele más rápido?",
        a: "No. Agitar la copia puede separar las capas químicas internas y crear manchas o líneas. Colócala boca abajo en un lugar templado (13–28 °C) durante 10 a 15 minutos.",
      },
      {
        q: "¿Qué diferencia hay entre película Polaroid i-Type y 600?",
        a: "La película Polaroid 600 lleva una batería integrada para alimentar cámaras vintage de los años 80 y 90; la i-Type no lleva batería, es más económica y funciona con Polaroid Now, Now+, OneStep+ e I-2.",
      },
    ];
  }
  if (hay.includes("instax")) {
    return [
      {
        q: "¿Cuántas fotos incluye un cartucho de Fujifilm Instax?",
        a: "Cada cartucho individual de Instax Mini, Instax Square o Instax Wide contiene exactamente 10 fotos con sensibilidad ISO 800 y revelado completo en unos 90 segundos.",
      },
      {
        q: "¿Se estropea el cartucho si abro la tapa trasera de la Instax?",
        a: "Si abres la tapa con fotos pendientes, la lámina superior expuesta a la luz saldrá completamente blanca; cierra la tapa de inmediato para intentar salvar las exposiciones inferiores del cartucho.",
      },
      {
        q: "¿Qué pilas debo usar en una Instax Mini 9, 11 o 12?",
        a: "Fujifilm recomienda pilas alcalinas AA de marca reconocida (LR6). Las pilas recargables NiMH suelen entregar menor voltaje (1,2 V frente a 1,5 V) y provocan parpadeos de error en el flash.",
      },
    ];
  }
  return [
    {
      q: "¿Qué tamaño de película instantánea conviene más por costo por foto?",
      a: "El formato Fujifilm Instax Mini (54 × 86 mm) ofrece el mejor equilibrio entre calidad química real y precio por disparo, especialmente comprando packs ahorro de 40 o 60 copias.",
    },
    {
      q: "¿Cómo conservar las fotos instantáneas para que no pierdan color?",
      a: "Guárdalas en álbumes con fundas de polipropileno libres de ácido y PVC, lejos de la luz solar directa, fuentes de calor y ambientes con humedad superior al 60 %.",
    },
    {
      q: "¿Los escáneres de rayos X del aeropuerto dañan las películas instantáneas?",
      a: "Los escáneres CT modernos de equipaje facturado y controles nuevos pueden velar películas ISO 800 (Instax/Polaroid). Llévalas siempre en el equipaje de mano y solicita inspección manual.",
    },
  ];
}

// ---------- Escritura de artículos WP supervivientes (content/wp/*.json) ----------
const wpOutDir = path.join(ROOT, "content", "wp");
fs.mkdirSync(wpOutDir, { recursive: true });
for (const oldFile of fs.readdirSync(wpOutDir)) {
  if (oldFile.endsWith(".json")) fs.unlinkSync(path.join(wpOutDir, oldFile));
}

const wpByOldPath = new Map(wpItems.map((x) => [x.oldPath, x]));

for (const d of survivors) {
  const item = wpByOldPath.get(d.oldPath);
  const parts = d.targetPath.split("/").filter(Boolean);
  const finalCategory = parts[0];
  const finalSlug = parts[1];
  const cleanedTitle = cleanTitle(item.title);
  const { html, toc } = cleanWpHtml(item.content, d.targetPath);
  const quickAnswer = extractFirstParagraph(html, cleanedTitle);
  const seoTitle = buildSeoTitle(cleanedTitle, finalSlug);
  const metaDescription = buildMetaDescription(quickAnswer, cleanedTitle);
  const donors = (donorsByTarget.get(d.targetPath) || []).map((x) => ({
    oldPath: x.oldPath,
    title: cleanTitle(x.originalTitle),
  }));

  const doc = {
    path: d.targetPath,
    slug: finalSlug,
    category: finalCategory,
    cluster:
      finalCategory === "curiosidades" || finalCategory === "problemas-y-soluciones" || finalCategory === "trucos"
        ? "guias-y-soluciones"
        : finalCategory === "accesorios"
          ? "albumes-y-accesorios"
          : finalCategory === "inspiracion"
            ? "camaras-infantiles-y-eventos"
            : finalCategory,
    source: "wp",
    type:
      finalCategory === "camaras-instax" ||
      finalCategory === "camaras-polaroid" ||
      finalCategory === "impresoras-portatiles" ||
      finalCategory === "peliculas-y-papel" ||
      finalCategory === "albumes-y-accesorios" ||
      finalCategory === "accesorios"
        ? "transactional"
        : "informational",
    status: "published",
    seoStatus: "indexed",
    releaseAt: LAUNCH_DATE,
    datePublished: item.postDate,
    dateModified: LAUNCH_DATE,
    title: cleanedTitle,
    seoTitle,
    metaDescription,
    primaryKeyword: finalSlug.replace(/-/g, " "),
    quickAnswer,
    keyPoints: buildKeyPoints(toc, cleanedTitle),
    comparison: buildTechTable(finalSlug, cleanedTitle),
    products: selectProductsForArticle(finalSlug, cleanedTitle, finalCategory),
    faqs: buildFaqs(cleanedTitle, finalSlug),
    toc,
    html,
    words: countWords(html) + countWords(quickAnswer),
    image: null,
    wpThumbUrl: item.wpThumbUrl || "",
    originalWpPath: d.oldPath,
    wpDecision: d.action,
    mergedFrom: donors,
  };

  fs.writeFileSync(path.join(wpOutDir, `${finalSlug}.json`), JSON.stringify(doc, null, 2));
}

// ---------- Generar data/redirects.json, data/pruned-410.json, data/wp-id-map.json, data/wp-migrated-urls.json ----------
const redirectsList = [];
const pruned410List = [];
const idMap = {};
const verifyUrls = [];

for (const d of decisions) {
  if (d.httpStatus === 200) {
    idMap[d.id] = { status: 301, target: d.targetPath };
    verifyUrls.push({ path: d.oldPath, expect: 200, action: d.action });
  } else if (d.httpStatus === 301 && d.targetPath) {
    redirectsList.push({ source: d.oldPath, destination: d.targetPath, reason: d.reason });
    idMap[d.id] = { status: 301, target: d.targetPath };
    verifyUrls.push({ path: d.oldPath, expect: 301, target: d.targetPath, action: d.action });
  } else {
    pruned410List.push(d.oldPath);
    idMap[d.id] = { status: 410 };
    verifyUrls.push({ path: d.oldPath, expect: 410, action: d.action });
  }
}

// Categorías heredadas vacías y /category/*
const extraRedirects = [
  { source: "/blog/", destination: "/", reason: "categoria-wp-vacia" },
  { source: "/category/blog/", destination: "/", reason: "categoria-wp-vacia" },
  { source: "/mejores-marcas/", destination: "/camaras-instax/", reason: "categoria-wp-vacia" },
  { source: "/category/mejores-marcas/", destination: "/camaras-instax/", reason: "categoria-wp-vacia" },
  { source: "/resenas/", destination: "/camaras-polaroid/", reason: "categoria-wp-vacia" },
  { source: "/category/resenas/", destination: "/camaras-polaroid/", reason: "categoria-wp-vacia" },
];
for (const er of extraRedirects) {
  redirectsList.push(er);
  verifyUrls.push({ path: er.source, expect: 301, target: er.destination, action: "legacy_category_301" });
}

const summaryCounts = {
  totalWpUrls: decisions.length,
  keep_and_boost: decisions.filter((d) => d.action === "keep_and_boost").length,
  change_url_301: decisions.filter((d) => d.action === "change_url_301").length,
  merge_301: decisions.filter((d) => d.action === "merge_301").length,
  delete_prune: decisions.filter((d) => d.action === "delete_prune").length,
  survivingWpArticles: survivors.length,
  totalRedirects301: redirectsList.length,
  totalPruned410: pruned410List.length,
};

fs.writeFileSync(
  path.join(ROOT, "data", "wp-migration-decisions.json"),
  JSON.stringify({ auditedAt: LAUNCH_DATE, summary: summaryCounts, decisions }, null, 2)
);
fs.writeFileSync(path.join(ROOT, "data", "redirects.json"), JSON.stringify(redirectsList, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "pruned-410.json"), JSON.stringify(pruned410List, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "wp-id-map.json"), JSON.stringify(idMap, null, 2));
fs.writeFileSync(
  path.join(ROOT, "data", "wp-migrated-urls.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), summary: summaryCounts, urls: verifyUrls }, null, 2)
);

console.log("=== MIGRACIÓN QUIRÚRGICA WP COMPLETADA ===");
console.log(summaryCounts);
