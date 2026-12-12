#!/usr/bin/env node
/**
 * scripts/build-seo-plan.mjs
 * Genera data/seo-plan.json (JSONL, 1 línea por objeto):
 * - Exactamente 1,600 artículos nuevos (800 transactional + 800 informational)
 * - Exactamente 20 con requiresImage: true (todas transactional y todas en Ola Inicial Día 1)
 * - 0% canibalización contra las 134 rutas finales migradas de WordPress ni entre sí
 * - Ola Inicial Activa (20% = 320 artículos: 160 TX [20 con imagen] + 160 IN) con releaseAt "2026-12-12"
 * - Bóveda ISR (80% = 1,280 artículos) a 10% mensual (160/mes) en patrón diario uniforme (5, 5, 6)
 *   durante 240 días (2026-12-13 -> 2027-08-09) en Orden Round-Robin entre silos y tipos.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LAUNCH = "2026-12-12";

const wpDec = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-migration-decisions.json"), "utf8"));
const blockedPaths = new Set([
  ...wpDec.decisions.map((d) => d.oldPath),
  ...wpDec.decisions.filter((d) => d.targetPath).map((d) => d.targetPath),
]);
const blockedSlugs = new Set([...blockedPaths].map((p) => p.split("/").filter(Boolean)[1]).filter(Boolean));

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\+/g, "-plus")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 74)
    .replace(/-+$/, "");

// 20 Artículos Transaccionales Estrella con Imagen Real (< 100 KB, .webp) — 100% en Ola Inicial Día 1
const FLAGSHIP_20 = [
  // 5 en camaras-instax
  {
    category: "camaras-instax",
    slug: "mejores-camaras-instantaneas-calidad-precio",
    title: "Mejores Cámaras Instantáneas Calidad-Precio: Comparativa Técnica Completa",
    primaryKeyword: "mejores camaras instantaneas calidad precio",
    imageSubject: "a curated tabletop collection of modern pastel and retro instant film cameras beside freshly developed white-bordered instant prints",
    imageAltBase: "Selección de mejores cámaras instantáneas calidad-precio",
  },
  {
    category: "camaras-instax",
    slug: "fujifilm-instax-mini-12-vs-mini-40-vs-mini-99",
    title: "Fujifilm Instax Mini 12 vs Mini 40 vs Mini 99: Comparativa Real de Óptica y Uso",
    primaryKeyword: "fujifilm instax mini 12 vs mini 40 vs mini 99",
    imageSubject: "three distinct instant film cameras in pastel cream, classic black leatherette, and matte graphite arranged side by side with mini instant prints",
    imageAltBase: "Comparativa de cámaras instantáneas compactas analógicas",
  },
  {
    category: "camaras-instax",
    slug: "mejores-camaras-instantaneas-hibridas-con-pantalla",
    title: "Mejores Cámaras Instantáneas Híbridas con Pantalla para Elegir Qué Imprimir",
    primaryKeyword: "mejores camaras instantaneas hibridas con pantalla",
    imageSubject: "a retro silver-and-black hybrid instant digital camera with metallic dials next to crisp mini instant photo prints",
    imageAltBase: "Cámara instantánea híbrida digital con pantalla LCD",
  },
  {
    category: "camaras-instax",
    slug: "instax-mini-vs-instax-square-vs-instax-wide",
    title: "Instax Mini vs Instax Square vs Instax Wide: Qué Formato Conviene Según Uso",
    primaryKeyword: "instax mini vs instax square vs instax wide",
    imageSubject: "three sizes of white-bordered instant photographs (small vertical, medium square, and wide panoramic) laid out beside a modern instant camera",
    imageAltBase: "Comparativa de formatos de foto instantánea mini, cuadrado y panorámico",
  },
  {
    category: "camaras-instax",
    slug: "fujifilm-instax-mini-evo-analisis-y-comparativa",
    title: "Fujifilm Instax Mini Evo a Fondo: Análisis, Lentes, Filtros y Alternativas",
    primaryKeyword: "fujifilm instax mini evo analisis comparativa",
    imageSubject: "a classic rangefinder-style silver and dark leather instant hybrid camera resting on an oak surface with developed travel prints",
    imageAltBase: "Cámara instantánea híbrida estilo retro con fotos reveladas",
  },
  // 4 en camaras-polaroid
  {
    category: "camaras-polaroid",
    slug: "polaroid-now-gen-2-vs-now-plus-vs-instax",
    title: "Polaroid Now Gen 2 vs Now+ vs Instax: Comparativa de Costo por Foto y Calidad",
    primaryKeyword: "polaroid now gen 2 vs now plus vs instax",
    imageSubject: "a classic boxy white-and-black instant camera with an iconic rainbow stripe resting beside large square white-framed instant photographs",
    imageAltBase: "Cámara instantánea formato cuadrado clásico con copias reveladas",
  },
  {
    category: "camaras-polaroid",
    slug: "mejores-camaras-polaroid-actuales-guia-compra",
    title: "Mejores Cámaras Polaroid Actuales: Now, Now+, Go Gen 2 e I-2 Comparadas",
    primaryKeyword: "mejores camaras polaroid actuales",
    imageSubject: "a pair of minimalist matte white and black square-format instant cameras next to a pocket mini instant camera and classic square prints",
    imageAltBase: "Gama de cámaras Polaroid actuales con fotos cuadradas",
  },
  {
    category: "camaras-polaroid",
    slug: "kodak-mini-shot-3-retro-vs-instax-mini-evo",
    title: "Kodak Mini Shot 3 Retro vs Instax Mini Evo: Sublimación 4PASS frente a Película",
    primaryKeyword: "kodak mini shot 3 retro vs instax mini evo",
    imageSubject: "a warm yellow-and-black retro square instant camera resting beside glossy laminated square snapshots and a film cartridge",
    imageAltBase: "Cámara instantánea retro de sublimación 4PASS junto a copias cuadradas",
  },
  {
    category: "camaras-polaroid",
    slug: "mejores-camaras-instantaneas-lomography-creativas",
    title: "Mejores Cámaras Instantáneas Lomography: Lomo'Instant Automat, Square y Wide",
    primaryKeyword: "mejores camaras instantaneas lomography",
    imageSubject: "an artistic retro-styled instant camera with interchangeable glass lens attachments and colorful gel filters beside creative double-exposure prints",
    imageAltBase: "Cámara instantánea creativa con filtros de color y exposiciones múltiples",
  },
  // 4 en impresoras-portatiles
  {
    category: "impresoras-portatiles",
    slug: "mejores-impresoras-fotograficas-portatiles-para-celular",
    title: "Mejores Impresoras Fotográficas Portátiles para Celular: Comparativa Real",
    primaryKeyword: "mejores impresoras fotograficas portatiles para celular",
    imageSubject: "a sleek pocket wireless photo printer ejecting a vivid snapshot beside a modern smartphone and stack of mini prints",
    imageAltBase: "Impresora fotográfica portátil inalámbrica imprimiendo desde un móvil",
  },
  {
    category: "impresoras-portatiles",
    slug: "instax-mini-link-3-vs-canon-selphy-qx20-vs-zoemini",
    title: "Instax Mini Link 3 vs Canon SELPHY QX20 vs Zoemini 2: ¿Cuál Imprime Mejor?",
    primaryKeyword: "instax mini link 3 vs canon selphy qx20 vs zoemini",
    imageSubject: "two compact minimalist portable photo printers in warm cream and sage tones alongside vivid square and wallet-sized photo prints",
    imageAltBase: "Comparativa de impresoras portátiles de sublimación, química y ZINK",
  },
  {
    category: "impresoras-portatiles",
    slug: "canon-selphy-cp1500-vs-kodak-dock-plus-4pass",
    title: "Canon SELPHY CP1500 vs Kodak Dock Plus 4PASS: Mejor Impresora 10×15 Portátil",
    primaryKeyword: "canon selphy cp1500 vs kodak dock plus 4pass",
    imageSubject: "a compact white desktop dye-sublimation photo printer producing vibrant 4x6 glossy postcard photographs on a wooden desk",
    imageAltBase: "Impresora fotográfica compacta de sublimación 10x15 cm con copias",
  },
  {
    category: "impresoras-portatiles",
    slug: "polaroid-hi-print-vs-xiaomi-pocket-vs-hp-sprocket",
    title: "Polaroid Hi-Print vs Xiaomi Pocket vs HP Sprocket: Impresoras Adhesivas Comparadas",
    primaryKeyword: "polaroid hi print vs xiaomi pocket vs hp sprocket",
    imageSubject: "a slim pocket sticker photo printer next to peel-and-stick colorful instant snapshots arranged inside an open travel notebook",
    imageAltBase: "Impresora fotográfica de bolsillo con copias adhesivas en cuaderno",
  },
  // 3 en peliculas-y-papel
  {
    category: "peliculas-y-papel",
    slug: "packs-ahorro-pelicula-instax-mini-mas-baratos-por-foto",
    title: "Packs Ahorro de Película Instax Mini: Dónde Salen Más Baratas por Foto",
    primaryKeyword: "packs ahorro pelicula instax mini mas baratos",
    imageSubject: "neatly stacked sealed instant film foil packs beside a fan of freshly developed white-bordered mini instant photographs",
    imageAltBase: "Packs ahorro de cartuchos de película instantánea mini",
  },
  {
    category: "peliculas-y-papel",
    slug: "mejores-cartuchos-polaroid-itype-600-go-packs-ahorro",
    title: "Mejores Cartuchos Polaroid i-Type, 600 y Go: Compatibilidad y Packs Ahorro",
    primaryKeyword: "mejores cartuchos polaroid i-type 600 go packs ahorro",
    imageSubject: "square instant film cartridges and freshly developed square photographs with crisp white borders on a warm wooden surface",
    imageAltBase: "Cartuchos de película cuadrada instantánea con fotografías reveladas",
  },
  {
    category: "peliculas-y-papel",
    slug: "mejor-papel-fotografico-zink-y-cartuchos-4pass",
    title: "Mejor Papel Fotográfico ZINK y Cartuchos 4PASS: Costo por Copia y Durabilidad",
    primaryKeyword: "mejor papel fotografico zink y cartuchos 4pass",
    imageSubject: "packs of glossy pocket photo paper sheets beside water-resistant laminated mini prints and a compact smartphone printer",
    imageAltBase: "Papel fotográfico portátil ZINK y cartuchos laminados 4PASS",
  },
  // 2 en camaras-infantiles-y-eventos
  {
    category: "camaras-infantiles-y-eventos",
    slug: "mejores-camaras-instantaneas-para-ninos-termicas",
    title: "Mejores Cámaras Instantáneas para Niños de Impresión Térmica Sin Tinta",
    primaryKeyword: "mejores camaras instantaneas para ninos termicas",
    imageSubject: "a playful pastel silicone kids instant thermal camera with rolls of white thermal paper and cute black-and-white printed drawings",
    imageAltBase: "Cámara instantánea infantil térmica sin tinta con rollos de papel",
  },
  {
    category: "camaras-infantiles-y-eventos",
    slug: "mejores-camaras-desechables-y-packs-para-bodas",
    title: "Mejores Cámaras Desechables y Packs Instantáneos para Bodas y Eventos",
    primaryKeyword: "mejores camaras desechables para bodas",
    imageSubject: "an elegant wedding guestbook table featuring instant cameras, disposable film cameras, linen guestbook album, and fine pens",
    imageAltBase: "Mesa de bodas con cámaras desechables, instantáneas y libro de firmas",
  },
  // 2 en albumes-y-accesorios
  {
    category: "albumes-y-accesorios",
    slug: "mejores-albumes-fotos-instantaneas-libres-de-acido",
    title: "Mejores Álbumes para Fotos Instantáneas Libres de Ácido (Mini, Square y Polaroid)",
    primaryKeyword: "mejores albumes fotos instantaneas libres de acido",
    imageSubject: "an open linen hardcover archival photo album filled with neatly inserted white-bordered instant photographs and handwritten notes",
    imageAltBase: "Álbum de lino libre de ácido lleno de fotos instantáneas",
  },
  {
    category: "albumes-y-accesorios",
    slug: "mejores-marcos-de-fotos-digitales-wifi-calidad-precio",
    title: "Mejores Marcos de Fotos Digitales WiFi Calidad-Precio (Frameo, Aura y Kodak)",
    primaryKeyword: "mejores marcos de fotos digitales wifi calidad precio",
    imageSubject: "a modern natural oak smart digital photo frame displaying a bright family beach memory on a sunlit living room credenza",
    imageAltBase: "Marco de fotos digital WiFi de madera mostrando recuerdos familiares",
  },
];

// ---------- Generadores de temas únicos y sin canibalización por cada silo ----------
const QUOTAS = {
  "camaras-instax": { tx: 145, inf: 135 },
  "camaras-polaroid": { tx: 115, inf: 115 },
  "impresoras-portatiles": { tx: 145, inf: 115 },
  "peliculas-y-papel": { tx: 145, inf: 135 },
  "camaras-infantiles-y-eventos": { tx: 95, inf: 75 },
  "albumes-y-accesorios": { tx: 115, inf: 65 },
  "guias-y-soluciones": { tx: 40, inf: 160 },
};

const INSTAX_MODELS = [
  "Instax Mini 12", "Instax Mini 40", "Instax Mini 99", "Instax Mini Evo", "Instax Mini LiPlay",
  "Instax Mini 90 Neo Classic", "Instax Mini 70", "Instax Square SQ1", "Instax Square SQ40",
  "Instax Square SQ6", "Instax Square SQ20", "Instax Wide 400", "Instax Wide 300", "Instax Wide Evo",
  "Instax Pal",
];
const POLAROID_MODELS = [
  "Polaroid Now Gen 2", "Polaroid Now+ Gen 2", "Polaroid Go Gen 2", "Polaroid I-2",
  "Polaroid OneStep+", "Polaroid 600 Vintage", "Polaroid SX-70", "Polaroid Flip",
  "Kodak Mini Shot 2 Retro", "Kodak Mini Shot 3 Retro", "Kodak Printomatic",
  "Kodak Step Touch", "Lomo'Instant Automat", "Lomo'Instant Square Glass", "Lomo'Instant Wide",
];
const PRINTER_MODELS = [
  "Instax Mini Link 3", "Instax Mini Link 2", "Instax Square Link", "Instax Link Wide",
  "Canon SELPHY CP1500", "Canon SELPHY QX20", "Canon SELPHY QX10", "Canon Zoemini 2",
  "Polaroid Hi-Print Gen 2", "Kodak Dock Plus 4PASS", "Kodak Mini 2 Retro", "Kodak Mini 3 Retro",
  "Kodak Step Instant", "Xiaomi Mi Portable Photo Printer", "HP Sprocket Panorama",
  "HP Sprocket Select", "Liene 4x6 Photo Printer", "HPRT CP4100",
];
const FILM_TYPES = [
  "Instax Mini Clásica", "Instax Mini Monochrome B&N", "Instax Mini Contact Sheet",
  "Instax Mini Rainbow", "Instax Mini Macaron", "Instax Mini Mermaid Tail",
  "Instax Mini Soft Lavender", "Instax Square White", "Instax Square Black Frame",
  "Instax Square Star Illumination", "Instax Square Sunset", "Instax Wide Clásica",
  "Instax Wide Monochrome", "Instax Wide Brushed Metallics", "Polaroid i-Type Color",
  "Polaroid i-Type B&N", "Polaroid i-Type Color Frames", "Polaroid 600 Color",
  "Polaroid 600 B&N", "Polaroid SX-70 Color", "Polaroid Go Color", "Polaroid Go Black Frame",
  "Papel ZINK 2x3 Canon", "Papel ZINK 2x3 Kodak", "Papel ZINK 2x3 HP Sprocket",
  "Papel ZINK Xiaomi", "Cartucho Kodak 4PASS 2.1x3.4", "Cartucho Kodak 4PASS 3x3",
  "Cartucho Kodak 4PASS 4x6", "Papel Canon SELPHY KP-108IN", "Papel Canon SELPHY XS-20L",
  "Cartucho Polaroid Hi-Print 2x3",
];

function buildClusterTopics() {
  const buckets = Object.fromEntries(Object.keys(QUOTAS).map((k) => [k, { tx: [], inf: [] }]));
  const usedSlugs = new Set(blockedSlugs);
  const usedKws = new Set();

  function addItem(category, type, slugRaw, title, primaryKeyword, extra = {}) {
    const bucketKey = type === "transactional" ? "tx" : "inf";
    const slug = slugify(slugRaw);
    if (!slug || usedSlugs.has(slug)) return false;
    const kw = primaryKeyword.toLowerCase().trim();
    if (usedKws.has(kw)) return false;
    const p = `/${category}/${slug}/`;
    if (blockedPaths.has(p)) return false;
    if (buckets[category][bucketKey].length >= QUOTAS[category][bucketKey]) return false;
    usedSlugs.add(slug);
    usedKws.add(kw);
    buckets[category][bucketKey].push({
      category,
      cluster: category,
      type,
      slug,
      path: p,
      title,
      primaryKeyword: kw,
      requiresImage: Boolean(extra.requiresImage),
      ...(extra.imageSubject ? { imageSubject: extra.imageSubject } : {}),
      ...(extra.imageAltBase ? { imageAltBase: extra.imageAltBase } : {}),
      status: "pending",
    });
    return true;
  }

  // 1. Insertar primero los 20 flagship con imagen
  for (const f of FLAGSHIP_20) {
    const ok = addItem(f.category, "transactional", f.slug, f.title, f.primaryKeyword, {
      requiresImage: true,
      imageSubject: f.imageSubject,
      imageAltBase: f.imageAltBase,
    });
    if (!ok) throw new Error(`Flagship bloqueado o duplicado: ${f.slug}`);
  }

  // 2. SILO 1: camaras-instax (145 TX, 135 IN)
  const instaxUseCases = [
    ["viajes ligeros", "para viajes ligeros"], ["principiantes", "para principiantes"],
    ["adolescentes y jóvenes", "para adolescentes"], ["fotografía callejera", "para fotografia callejera"],
    ["retratos y selfies", "para retratos y selfies"], ["fiestas nocturnas", "para fiestas de noche"],
    ["regalo de Navidad", "para regalar en navidad"], ["regalo de cumpleaños", "para regalar en cumpleanos"],
    ["parejas y aniversarios", "para regalar a tu pareja"], ["presupuesto menos de 100 euros", "baratas menos de 100 euros"],
    ["presupuesto menos de 150 euros", "calidad precio menos de 150 euros"], ["fotógrafos exigentes", "gama alta fotografos"],
    ["doble exposición creativa", "con doble exposicion"], ["batería recargable USB-C", "con bateria recargable usb c"],
    ["espejo selfie y modo macro", "con modo selfie y macro"], ["control de brillo manual", "con control de brillo manual"],
    ["guardar copia digital en microSD", "con tarjeta microsd"], ["conectar al móvil por Bluetooth", "con bluetooth para movil"],
    ["bodas y mesas de invitados", "para libro de firmas de boda"], ["estudiantes universitarios", "para universitarios"],
  ];
  // Versus cruzados reales entre modelos Instax
  for (let i = 0; i < INSTAX_MODELS.length; i++) {
    for (let j = i + 1; j < INSTAX_MODELS.length; j++) {
      const a = INSTAX_MODELS[i], b = INSTAX_MODELS[j];
      addItem("camaras-instax", "transactional", `${a}-vs-${b}-comparativa`, `${a} vs ${b}: Comparativa Técnica, Formato y Cuál Comprar`, `${a} vs ${b}`);
    }
  }
  for (const m of INSTAX_MODELS) {
    addItem("camaras-instax", "transactional", `opiniones-${m}-vale-la-pena`, `${m}: Análisis Real, Pros, Contras y Si Vale la Pena Comprarla`, `opiniones ${m} vale la pena`);
    addItem("camaras-instax", "transactional", `mejores-packs-y-kits-${m}`, `Mejores Packs y Kits con ${m}: Cámara + Película + Funda`, `pack ${m} con pelicula y funda`);
    addItem("camaras-instax", "transactional", `alternativas-a-${m}`, `Mejores Alternativas a ${m} por Precio y Tamaño de Foto`, `alternativas a ${m}`);
  }
  for (const [label, kw] of instaxUseCases) {
    addItem("camaras-instax", "transactional", `mejores-camaras-instax-${kw}`, `Mejores Cámaras Fujifilm Instax para ${label}: Comparativa`, `mejores camaras instax ${kw}`);
  }
  // Informativos Instax (135)
  const instaxInfoAngles = [
    ["como-usar", "Cómo Usar la {M} Paso a Paso desde el Primer Cartucho", "como usar {m}"],
    ["guia-modos-y-ajustes", "Modos, Diales y Ajustes de Exposición de la {M}", "ajustes y modos {m}"],
    ["distancia-enfoque-y-flash", "Distancia Mínima de Enfoque y Alcance del Flash en la {M}", "distancia enfoque flash {m}"],
    ["bateria-y-pilas", "Qué Pilas o Batería Usa la {M} y Cuántos Cartuchos Dura", "bateria pilas {m}"],
    ["fotos-selfie-y-close-up", "Cómo Lograr Selfies Nítidos sin Error de Paralaje en la {M}", "selfie close up {m}"],
    ["trucos-exposicion-sol-y-sombra", "Cómo Evitar Fotos Quemadas o Subexpuestas con la {M}", "exposicion sol sombra {m}"],
    ["limpieza-y-mantenimiento", "Cómo Limpiar Lente, Visor y Rodillos de la {M} sin Dañarla", "limpiar rodillos lente {m}"],
    ["cargar-pelicula-y-contador", "Cómo Cargar el Cartucho y Leer el Contador de la {M}", "cargar cartucho contador {m}"],
    ["errores-luces-led", "Significado de las Luces LED Parpadeantes en la {M}", "luces parpadeando {m}"],
  ];
  for (const m of INSTAX_MODELS) {
    for (const [pref, tTpl, kTpl] of instaxInfoAngles) {
      addItem("camaras-instax", "informational", `${pref}-${m}`, tTpl.replace("{M}", m), kTpl.replace("{m}", m));
    }
  }

  // 3. SILO 2: camaras-polaroid (115 TX, 115 IN)
  for (let i = 0; i < POLAROID_MODELS.length; i++) {
    for (let j = i + 1; j < POLAROID_MODELS.length; j++) {
      const a = POLAROID_MODELS[i], b = POLAROID_MODELS[j];
      addItem("camaras-polaroid", "transactional", `${a}-vs-${b}`, `${a} vs ${b}: Comparativa de Óptica, Película y Costo por Foto`, `${a} vs ${b}`);
    }
  }
  for (const m of POLAROID_MODELS) {
    addItem("camaras-polaroid", "transactional", `analisis-${m}-precio-y-opinion`, `${m}: Reseña Completa, Especificaciones y Dónde Comprarla`, `${m} opiniones y precio`);
    addItem("camaras-polaroid", "transactional", `mejores-kits-regalo-${m}`, `Mejores Kits y Packs de Inicio con ${m} y Película Compatible`, `pack ${m} con pelicula`);
  }
  const polaroidInfoAngles = [
    ["como-usar", "Cómo Usar la {M} por Primera Vez sin Desperdiciar Fotos", "como usar {m}"],
    ["doble-exposicion-y-temporizador", "Cómo Hacer Doble Exposición y Usar el Temporizador en la {M}", "doble exposicion {m}"],
    ["control-exposicion-ev", "Cómo Regular la Compensación de Exposición (+/- EV) en la {M}", "compensacion exposicion {m}"],
    ["compatibilidad-pelicula", "Qué Película Exacta Funciona en la {M} y Cuál Evitar", "pelicula compatible {m}"],
    ["bateria-carga-autonomia", "Autonomía, Carga USB-C y Cuidado de Batería de la {M}", "bateria autonomia {m}"],
    ["enfoque-y-retratos", "Distancia de Enfoque, Lentes y Retratos Nítidos con la {M}", "enfoque retratos {m}"],
    ["app-y-modos-creativos", "Funciones Creativas, Filtros y Control Remoto en la {M}", "modos creativos {m}"],
    ["solucion-fallos-comunes", "Fallos Frecuentes de la {M}: Diagnóstico Rápido y Arreglo", "problemas soluciones {m}"],
    ["limpieza-rodillos-cuidado", "Cómo Limpiar los Rodillos y Proteger el Objetivo de la {M}", "limpiar rodillos {m}"],
  ];
  for (const m of POLAROID_MODELS) {
    for (const [pref, tTpl, kTpl] of polaroidInfoAngles) {
      addItem("camaras-polaroid", "informational", `${pref}-${m}`, tTpl.replace("{M}", m), kTpl.replace("{m}", m));
    }
  }

  // 4. SILO 3: impresoras-portatiles (145 TX, 115 IN)
  for (let i = 0; i < PRINTER_MODELS.length; i++) {
    for (let j = i + 1; j < PRINTER_MODELS.length; j++) {
      const a = PRINTER_MODELS[i], b = PRINTER_MODELS[j];
      addItem("impresoras-portatiles", "transactional", `${a}-vs-${b}`, `${a} vs ${b}: Comparativa de Calidad de Color y Costo por Copia`, `${a} vs ${b}`);
    }
  }
  for (const m of PRINTER_MODELS) {
    addItem("impresoras-portatiles", "transactional", `resena-${m}-vale-la-pena`, `${m}: Análisis de Impresión, Costo por Foto y Alternativas`, `${m} analisis opiniones`);
    addItem("impresoras-portatiles", "transactional", `packs-impresora-y-papel-${m}`, `Mejores Packs de ${m} con Papel Fotográfico Incluido`, `pack ${m} con papel`);
  }
  const printerInfoAngles = [
    ["como-conectar-movil", "Cómo Conectar la {M} a iPhone y Android por Bluetooth o WiFi", "conectar {m} iphone android"],
    ["calibracion-color-y-brillo", "Cómo Ajustar Color, Contraste y Bordes en la App de {M}", "ajustar color app {m}"],
    ["papel-y-cartucho-compatible", "Qué Papel y Cartucho Exacto Usa la {M} (y Costo por Copia)", "papel compatible {m}"],
    ["solucion-rayas-y-atascos", "Cómo Limpiar el Cabezal y Solucionar Rayas o Atascos en {M}", "solucionar rayas atascos {m}"],
    ["bateria-autonomia-impresiones", "Cuántas Fotos Imprime por Carga la {M} y Cómo Cuidar la Batería", "bateria cuantas fotos imprime {m}"],
    ["imprimir-fotos-carnet-y-collage", "Cómo Imprimir Collages, Marcos Polaroid y Fotos Carnet en {M}", "imprimir collage marco polaroid {m}"],
    ["comparativa-tecnologia-impresion", "Tecnología de Impresión de la {M}: Durabilidad Frente a Humedad y Luz", "durabilidad fotos {m}"],
  ];
  for (const m of PRINTER_MODELS) {
    for (const [pref, tTpl, kTpl] of printerInfoAngles) {
      addItem("impresoras-portatiles", "informational", `${pref}-${m}`, tTpl.replace("{M}", m), kTpl.replace("{m}", m));
    }
  }

  // 5. SILO 4: peliculas-y-papel (145 TX, 135 IN)
  for (let i = 0; i < FILM_TYPES.length; i++) {
    const f = FILM_TYPES[i];
    addItem("peliculas-y-papel", "transactional", `pack-ahorro-${f}`, `Packs Ahorro de ${f}: Precio por Foto y Dónde Comprar Original`, `comprar ${f} barato`);
    addItem("peliculas-y-papel", "transactional", `mejores-ofertas-${f}-20-40-60`, `${f} en Packs de 20, 40 y 60 Fotos: Comparativa de Ahorro Real`, `pack ahorro ${f}`);
    addItem("peliculas-y-papel", "transactional", `camaras-compatibles-y-alternativas-${f}`, `Qué Cámaras Usan ${f} y Mejores Alternativas Compatibles`, `alternativas ${f}`);
    for (let j = i + 1; j < Math.min(i + 4, FILM_TYPES.length); j++) {
      const f2 = FILM_TYPES[j];
      addItem("peliculas-y-papel", "transactional", `${f}-vs-${f2}`, `${f} vs ${f2}: Diferencias en Color, Medidas y Costo por Foto`, `${f} vs ${f2}`);
    }
  }
  const filmInfoAngles = [
    ["medidas-y-compatibilidad", "Medidas Exactas en mm y Cámaras Compatibles con {F}", "medidas compatibilidad {f}"],
    ["caducidad-y-conservacion", "Fecha de Caducidad y Cómo Conservar en Nevera el {F}", "caducidad conservar nevera {f}"],
    ["tiempo-revelado-y-temperatura", "Cómo Afecta el Frío o Calor al Revelado de {F}", "temperatura revelado {f}"],
    ["viajar-avion-rayos-x", "Cómo Proteger {F} de los Escáneres de Rayos X y CT en Aeropuertos", "rayos x aeropuerto {f}"],
    ["diferencias-acabado-y-color", "Fidelidad de Color, Contraste y Acabado de {F} en Exteriores e Interiores", "calidad color {f}"],
  ];
  for (const f of FILM_TYPES) {
    for (const [pref, tTpl, kTpl] of filmInfoAngles) {
      addItem("peliculas-y-papel", "informational", `${pref}-${f}`, tTpl.replace("{F}", f), kTpl.replace("{f}", f));
    }
  }

  // 6. SILO 5: camaras-infantiles-y-eventos (95 TX, 75 IN)
  const kidsAndEventTx = [
    ["camaras-instantaneas-ninos-3-a-5-anos", "Mejores Cámaras Instantáneas para Niños de 3 a 5 Años (Irrompibles)", "camara instantanea ninos 3 a 5 anos"],
    ["camaras-instantaneas-ninos-6-a-8-anos", "Mejores Cámaras Instantáneas para Niños de 6 a 8 Años", "camara instantanea ninos 6 a 8 anos"],
    ["camaras-instantaneas-ninos-9-a-12-anos", "Mejores Cámaras Instantáneas para Niños de 9 a 12 Años", "camara instantanea ninos 9 a 12 anos"],
    ["mejores-camaras-instantaneas-regalo-comunion", "Mejores Cámaras Instantáneas para Regalo de Primera Comunión", "camara instantanea regalo comunion"],
    ["mejores-camaras-instantaneas-regalo-navidad-ninos", "Mejores Cámaras Instantáneas para Regalar en Navidad a Niños", "camara instantanea regalo navidad ninos"],
    ["mejores-rollos-papel-termico-sin-bpa-camara-infantil", "Mejores Rollos de Papel Térmico Sin BPA para Cámaras Infantiles", "rollos papel termico sin bpa camara infantil"],
    ["papel-termico-adhesivo-para-camaras-ninos", "Mejor Papel Térmico Adhesivo para Cámaras Instantáneas de Niños", "papel termico adhesivo camara ninos"],
    ["kodak-funsaver-vs-fujifilm-quicksnap-bodas", "Kodak FunSaver vs Fujifilm QuickSnap: Mejor Cámara Desechable para Bodas", "kodak funsaver vs fujifilm quicksnap"],
    ["packs-10-camaras-desechables-para-bodas", "Mejores Packs de 5 y 10 Cámaras Desechables para Mesas de Boda", "pack camaras desechables bodas"],
    ["camaras-desechables-acuaticas-playa-y-piscina", "Mejores Cámaras Desechables Acuáticas Sumergibles para Playa y Verano", "mejores camaras desechables acuaticas"],
    ["camaras-desechables-blanco-y-negro-ilford-xp2", "Mejores Cámaras Desechables en Blanco y Negro (Ilford HP5 y XP2)", "camaras desechables blanco y negro"],
    ["mejor-camara-instantanea-para-libro-firmas-boda", "Mejor Cámara Instantánea para Libro de Firmas de Boda (Mini vs Wide)", "mejor camara instantanea libro firmas boda"],
    ["mejores-kits-photocall-boda-con-instax", "Mejores Kits de Photocall y Rincón de Firmas con Cámara Instantánea", "kit photocall boda camara instantanea"],
    ["mejores-camaras-reutilizables-35mm-kodak-ektar-h35", "Mejores Cámaras Reutilizables 35mm (Kodak Ektar H35, M35 y Ilford Sprite)", "mejores camaras reutilizables 35mm"],
    ["kodak-ektar-h35-vs-h35n-medio-formato", "Kodak Ektar H35 vs H35N: Comparativa de Cámaras Half-Frame de 72 Fotos", "kodak ektar h35 vs h35n"],
    ["camara-termica-infantil-vs-instax-mini-12", "Cámara Térmica Infantil vs Instax Mini 12: Cuál Regalar Según Edad", "camara termica infantil vs instax mini 12"],
    ["mejores-camaras-instantaneas-para-bautizos-y-baby-shower", "Mejores Cámaras Instantáneas y Álbumes para Baby Shower y Bautizos", "camara instantanea baby shower bautizo"],
    ["mejores-camaras-instantaneas-para-graduaciones", "Mejores Cámaras Instantáneas y Packs de Película para Graduaciones", "camara instantanea graduacion"],
    ["mejores-camaras-instantaneas-para-fiestas-quinceanera", "Mejores Cámaras Instantáneas y Libros de Firmas para Fiestas de 15 Años", "camara instantanea quinceanera"],
    ["mejores-camaras-instantaneas-para-campamentos-verano", "Mejores Cámaras Instantáneas Resistentes para Campamentos de Verano", "camara instantanea campamento verano"],
  ];
  for (const [s, t, k] of kidsAndEventTx) {
    addItem("camaras-infantiles-y-eventos", "transactional", s, t, k);
  }
  const eventTypes = [
    "bodas al aire libre", "bodas de noche en salón", "cumpleaños infantiles", "fiestas de 30 años",
    "fiestas de 40 y 50 años", "despedidas de soltera", "aniversarios de bodas", "cenas de empresa",
    "navidad y fin de año", "festivales de música", "viajes de fin de curso", "reuniones familiares",
    "comuniones en jardín", "fiestas temáticas retro", "inauguraciones de tiendas",
  ];
  const kidsBrands = [
    "VTech KidiZoom PrintCam", "myFirst Camera Insta 2", "myFirst Camera Insta Wi", "Canal Toys Photo Creator",
    "ESOXOFFORE Cámara Térmica", "Mafiti Cámara Instantánea Infantil", "Dylanto Cámara Infantil Térmica",
    "Gofunly Cámara Instantánea Niños", "Kikidex Cámara Infantil", "Hyleton Cámara Térmica",
    "Kodak Printomatic Niños", "Instax Mini 12 Kids Kit", "Polaroid Go para Jóvenes", "AgfaPhoto Realikids Instant Cam",
    "Denver KPC-1370",
  ];
  for (const b of kidsBrands) {
    addItem("camaras-infantiles-y-eventos", "transactional", `analisis-${b}`, `${b}: Opiniones, Costo de Rollos y Edad Recomendada`, `${b} opiniones`);
    addItem("camaras-infantiles-y-eventos", "transactional", `rollos-y-accesorios-para-${b}`, `Rollos Térmicos y Fundas Compatibles con ${b}`, `rollos papel ${b}`);
  }
  for (const ev of eventTypes) {
    addItem("camaras-infantiles-y-eventos", "transactional", `mejores-camaras-y-packs-para-${ev}`, `Mejores Cámaras Instantáneas y Packs de Película para ${ev}`, `camara instantanea para ${ev}`);
    addItem("camaras-infantiles-y-eventos", "transactional", `mejores-libros-de-firmas-para-${ev}`, `Mejores Libros de Firmas y Álbumes Instantáneos para ${ev}`, `libro de firmas fotos ${ev}`);
    addItem("camaras-infantiles-y-eventos", "transactional", `kits-decoracion-y-carteles-fotos-${ev}`, `Mejores Kits de Carteles, Marcos y Accesorios Fotográficos para ${ev}`, `kit fotos instantaneas ${ev}`);
  }
  // Informativos infantiles y eventos (75)
  for (const ev of eventTypes) {
    addItem("camaras-infantiles-y-eventos", "informational", `cuantos-cartuchos-comprar-para-${ev}`, `Cuántos Cartuchos Instantáneos Calcular para ${ev}`, `cuantos cartuchos para ${ev}`);
    addItem("camaras-infantiles-y-eventos", "informational", `como-organizar-rincon-fotos-${ev}`, `Cómo Organizar un Rincón de Fotos Instantáneas en ${ev} sin Atascos`, `organizar rincon fotos ${ev}`);
    addItem("camaras-infantiles-y-eventos", "informational", `iluminacion-y-flash-fotos-${ev}`, `Cómo Iluminar el Photocall de ${ev} para Fotos Instantáneas Nítidas`, `iluminacion photocall instantanea ${ev}`);
  }
  for (const b of kidsBrands) {
    addItem("camaras-infantiles-y-eventos", "informational", `como-cambiar-rollo-y-configurar-${b}`, `Cómo Cambiar el Rollo Térmico y Ajustar Densidad en ${b}`, `cambiar rollo ${b}`);
    addItem("camaras-infantiles-y-eventos", "informational", `seguridad-y-duracion-fotos-${b}`, `Duración del Papel Térmico y Seguridad Sin BPA en ${b}`, `papel termico sin bpa ${b}`);
  }

  // 7. SILO 6: albumes-y-accesorios (115 TX, 65 IN)
  const accProducts = [
    "álbumes de 64 bolsillos", "álbumes de 128 bolsillos", "álbumes de 256 bolsillos", "álbumes tipo scrapbook hojas negras",
    "fundas rígidas transparentes acrílicas", "fundas de piel sintética con correa", "estuches rígidos EVA impermeables",
    "marcos acrílicos magnéticos de sobremesa", "marcos múltiples de pared", "cajas archivadoras de madera",
    "filtros de colores close-up", "lentes espejo selfie", "trípodes flexibles con rosca 1/4",
    "correas trenzadas ergonómicas", "pegatinas y esquinas autoadhesivas", "rotuladores metálicos para bordes",
    "bolsas blindadas anti rayos X", "baterías AA alcalinas de alto rendimiento", "cargadores USB-C compactos",
    "kits de limpieza de rodillos y lentes",
  ];
  const accTargets = [
    "Instax Mini 12 y 11", "Instax Mini Evo y 99", "Instax Square SQ1 y SQ40",
    "Instax Wide 400 y 300", "Polaroid Now y Now+", "Polaroid Go Gen 2",
  ];
  for (const p of accProducts) {
    for (const t of accTargets) {
      addItem("albumes-y-accesorios", "transactional", `mejores-${p}-para-${t}`, `Mejores ${p} para ${t}: Ajuste Exacto y Calidad`, `mejores ${p} ${t}`);
    }
  }
  const frameBrands = [
    "Frameo 10.1 pulgadas", "Frameo 15.6 pulgadas", "Aura Carver", "Aura Mason",
    "Kodak RWF-108", "Nixplay Smart 10.1", "Dragon Touch Classic 10", "BSIMB WiFi 10.1",
    "Arzopa D10", "Skylight Frame 10",
  ];
  for (const fb of frameBrands) {
    addItem("albumes-y-accesorios", "transactional", `analisis-marco-digital-wifi-${fb}`, `Marco Digital WiFi ${fb}: Opiniones, Pantalla IPS y Alternativas`, `marco digital wifi ${fb}`);
  }
  // Informativos álbumes y accesorios (65)
  const accInfoAngles = [
    ["como-elegir-tamano-bolsillo", "Cómo Medir el Tamaño Exacto de Bolsillo para {T} sin Doblar Fotos", "tamano bolsillo album {t}"],
    ["polipropileno-vs-pvc", "Por Qué Elegir Fundas Sin Ácido ni PVC para Conservar Fotos de {T}", "fundas sin acido pvc {t}"],
    ["como-pegar-sin-danar-quimica", "Cómo Pegar Fotos de {T} en Scrapbooks sin Dañar la Emulsión", "pegar fotos scrapbook {t}"],
    ["que-rotuladores-no-manchan", "Qué Rotuladores Permanentes Usar en el Marco Blanco de {T}", "rotuladores escribir marco {t}"],
    ["proteccion-humedad-y-uv", "Cómo Evitar Decoloración Solar y Humedad en Álbumes de {T}", "evitar decoloracion fotos {t}"],
    ["filtros-creativos-uso", "Cómo Usar Filtros de Color y Lentes Macro en {T}", "como usar filtros {t}"],
    ["como-transportar-en-viaje", "Cómo Proteger tu {T} y Cartuchos en Mochila o Avión", "transportar camara viaje {t}"],
    ["como-colgar-sin-perforar", "Ideas para Exhibir Fotos de {T} en Pared sin Perforar el Papel", "colgar exhibir fotos {t}"],
    ["limpieza-funda-y-lente", "Mantenimiento de Fundas, Correas y Lentes de {T}", "limpiar funda lente {t}"],
    ["organizacion-cronologica", "Cómo Clasificar y Etiquetar Colecciones Grandes de Fotos {T}", "organizar coleccion fotos {t}"],
  ];
  for (const t of accTargets) {
    for (const [pref, tTpl, kTpl] of accInfoAngles) {
      addItem("albumes-y-accesorios", "informational", `${pref}-${t}`, tTpl.replace("{T}", t), kTpl.replace("{t}", t));
    }
  }
  for (const fb of frameBrands.slice(0, 5)) {
    addItem("albumes-y-accesorios", "informational", `como-configurar-app-marco-${fb}`, `Cómo Configurar y Enviar Fotos desde el Móvil al Marco ${fb}`, `configurar marco digital ${fb}`);
  }

  // 8. SILO 7: guias-y-soluciones (40 TX, 160 IN)
  const techTx = [
    ["mejores-kits-limpieza-rodillos-camaras-instantaneas", "Mejores Kits de Limpieza para Rodillos y Lentes de Cámaras Instantáneas", "kit limpieza rodillos camara instantanea"],
    ["mejores-pilas-aa-para-camaras-instax", "Mejores Pilas AA Alcalinas para Instax Mini: Evita Fallos de Flash", "mejores pilas aa para instax mini"],
    ["mejores-pilas-cr2-para-instax-square", "Mejores Pilas CR2 de Litio para Instax Square SQ1 y SQ40", "mejores pilas cr2 instax square"],
    ["mejores-bolsas-antirrayos-x-peliculas-aeropuerto", "Mejores Bolsas Antirrayos X para Viajar con Películas Instantáneas", "bolsa anti rayos x pelicula fotografica"],
    ["mejores-escaneres-portatiles-para-digitalizar-fotos-instantaneas", "Mejores Escáneres y Soportes para Digitalizar Fotos Instantáneas sin Reflejos", "escaner digitalizar fotos instantaneas"],
    ["mejores-luces-led-portatiles-para-camaras-instantaneas", "Mejores Mini Focos LED Portátiles para Fotos Instantáneas de Noche", "luz led portatil para fotos instantaneas"],
    ["mejores-tarjetas-microsd-para-instax-mini-evo-y-liplay", "Mejores Tarjetas microSD Compatibles con Instax Mini Evo, LiPlay y Kodak", "tarjeta microsd instax mini evo"],
    ["mejores-cables-y-cargadores-usb-c-seguros-polaroid-instax", "Mejores Cargadores USB-C Seguros (5V) para Polaroid Now, Go e Instax Evo", "cargador usb c seguro polaroid instax"],
    ["mejores-tripodes-de-mesa-para-camaras-instantaneas", "Mejores Trípodes Compactos para Fotos de Larga Exposición con Polaroid e Instax", "tripode camara instantanea polaroid instax"],
    ["mejores-cajas-estancas-y-desecantes-para-peliculas", "Mejores Cajas Herméticas y Sobres de Gel de Sílice para Película Fotográfica", "caja hermetica guardar pelicula instantanea"],
  ];
  for (const [s, t, k] of techTx) {
    addItem("guias-y-soluciones", "transactional", s, t, k);
  }
  // 30 comparativas técnicas adicionales orientadas a resolver problemas comprando el equipo correcto
  const problemBuyPairs = [
    ["camaras-instantaneas-que-no-desperdician-pelicula", "Cámaras Instantáneas que No Desperdician Película: Híbridas con Previsualización", "camara instantanea sin desperdiciar pelicula"],
    ["camaras-instantaneas-con-mejor-flash-nocturno", "Cámaras Instantáneas con Mejor Flash Automático para Fotos de Noche", "camara instantanea mejor flash noche"],
    ["camaras-instantaneas-mas-faciles-para-mayores", "Cámaras Instantáneas Más Fáciles de Usar para Adultos Mayores", "camara instantanea facil adultos mayores"],
    ["camaras-instantaneas-con-mejor-enfoque-macro", "Cámaras Instantáneas con Mejor Enfoque Macro y Retratos Cercanos", "camara instantanea mejor enfoque macro"],
    ["camaras-instantaneas-sin-pilas-recargables", "Mejores Cámaras Instantáneas Recargables sin Pilas AA", "camara instantanea recargable sin pilas"],
    ["impresoras-portatiles-con-menor-costo-por-foto", "Impresoras Portátiles con Menor Costo por Foto: Ranking Real", "impresora portatil menor costo por foto"],
    ["impresoras-portatiles-resistentes-al-agua", "Mejores Impresoras Portátiles con Fotos Laminadas Resistentes al Agua", "impresora portatil fotos resistentes agua"],
    ["camaras-instantaneas-con-temporizador-para-grupos", "Mejores Cámaras Instantáneas con Temporizador Integrado para Fotos de Grupo", "camara instantanea con temporizador"],
    ["camaras-instantaneas-con-doble-exposicion", "Mejores Cámaras Instantáneas con Modo Doble Exposición Creativa", "camara instantanea doble exposicion"],
    ["camaras-instantaneas-ligeras-menos-300g", "Mejores Cámaras Instantáneas Ultraligeras de Menos de 300 Gramos", "camara instantanea ligera bolsillo"],
    ["camaras-instantaneas-con-control-manual-apertura", "Mejores Cámaras Instantáneas con Control Manual de Apertura y Velocidad", "camara instantanea control manual"],
    ["camaras-instantaneas-con-espejo-selfie-real", "Mejores Cámaras Instantáneas con Espejo Selfie y Corrección de Paralaje", "camara instantanea espejo selfie"],
    ["mejores-cajas-de-luz-para-escanear-fotos-polaroid", "Mejores Cajas de Luz Difusa para Fotografiar y Digitalizar Polaroids", "caja luz digitalizar polaroids"],
    ["mejores-filtros-nd-para-polaroid-pleno-sol", "Mejores Filtros ND y Parasoles para Polaroid a Pleno Sol", "filtros nd polaroid pleno sol"],
    ["mejores-cortadoras-y-troqueladoras-scrapbook-instantaneo", "Mejores Cortadoras y Troqueladoras para Álbumes de Fotos Instantáneas", "troqueladora album fotos instantaneas"],
    ["mejores-washi-tapes-para-decorar-fotos-instax", "Mejores Packs de Washi Tape para Decorar Marcos Instax y Polaroid", "washi tape fotos instax polaroid"],
    ["mejores-soportes-madera-exhibir-fotos-instantaneas", "Mejores Soportes de Madera y Pinzas de Mesa para Fotos Instantáneas", "soportes madera fotos instantaneas"],
    ["mejores-imanes-nevera-para-fotos-instax-y-polaroid", "Mejores Marcos Magnéticos de Nevera para Fotos Instax Mini y Polaroid", "marcos magneticos nevera fotos instax"],
    ["mejores-fundas-impermeables-para-llevar-instax-playa", "Mejores Bolsas Estancas para Proteger tu Instax en la Playa y Barco", "bolsa impermeable camara instax playa"],
    ["mejores-mochilas-pequenas-para-camara-instantanea-y-cartuchos", "Mejores Bolsos Bandolera para Cámara Instantánea y 4 Cartuchos Extra", "bolso bandolera camara instantanea"],
    ["mejores-correas-cuello-cuero-para-polaroid-e-instax", "Mejores Correas de Cuero y Algodón para Polaroid Now e Instax Mini Evo", "correa cuello camara instantanea"],
    ["mejores-sobres-regalo-para-entregar-fotos-instantaneas", "Mejores Sobres Kraft y Portafotos para Regalar Copias Instantáneas", "sobres regalo fotos instantaneas"],
    ["mejores-marcadores-acrilicos-para-escribir-en-polaroid", "Mejores Marcadores Acrílicos de Secado Rápido para Fotos Polaroid", "marcadores escribir fotos polaroid"],
    ["mejores-cajas-metalicas-para-guardar-instax-mini", "Mejores Cajas Metálicas Organizadoras para Colecciones de Instax Mini", "caja metalica guardar fotos instax"],
    ["mejores-paneles-rejilla-metalica-para-fotos-instantaneas", "Mejores Paneles de Rejilla Metálica para Pared de Fotos Instantáneas", "rejilla pared fotos instantaneas"],
    ["mejores-impresoras-fotos-bluetooth-para-iphone", "Mejores Impresoras Fotográficas Portátiles 100 % Compatibles con iPhone", "impresora fotos portatil iphone"],
    ["mejores-impresoras-fotos-bluetooth-para-android", "Mejores Impresoras Fotográficas Portátiles para Móviles Android", "impresora fotos portatil android"],
    ["mejores-camaras-instantaneas-para-fotografia-blanco-y-negro", "Mejores Cámaras Instantáneas para Fotografía en Blanco y Negro", "camara instantanea blanco y negro"],
    ["mejores-camaras-instantaneas-para-arquitectura-y-paisajes", "Mejores Cámaras Instantáneas de Formato Ancho para Paisajes y Arquitectura", "camara instantanea paisajes wide"],
    ["mejores-camaras-instantaneas-para-mascotas", "Mejores Cámaras Instantáneas Rápidas para Fotografiar Perros y Mascotas", "camara instantanea mascotas perros"],
  ];
  for (const [s, t, k] of problemBuyPairs) {
    addItem("guias-y-soluciones", "transactional", s, t, k);
  }

  // Informativos técnicos guias-y-soluciones (160)
  const troubleshootIssues = [
    ["fotos-salen-totalmente-blancas", "Por Qué las Fotos Salen Totalmente Blancas"],
    ["fotos-salen-completamente-negras", "Por Qué las Fotos Salen Completamente Negras"],
    ["fotos-con-manchas-azules-o-verdes", "Causas de Manchas Azules, Verdes o Químicas en Fotos Instantáneas"],
    ["fotos-con-lineas-verticales-repetitivas", "Cómo Eliminar Líneas Verticales o Marcas de Rodillo"],
    ["luz-naranja-parpadea-rapido", "Qué Significa el Parpadeo Rápido de Luz Naranja o Roja"],
    ["luz-parpadea-lento-y-no-dispara", "Qué Hacer si la Luz Parpadea Lento y el Obturador No Dispara"],
    ["cartucho-no-expulsa-lamina-negra", "El Cartucho No Expulsa la Lámina Negra Protectora (Dark Slide)"],
    ["contador-marcado-en-s-no-baja", "El Contador de Fotos Se Queda en S y No Avanza"],
    ["lente-atascado-no-sale-ni-cierra", "Cómo Desatascar un Objetivo que No Sale ni Se Cierra"],
    ["flash-no-dispara-en-interiores", "El Flash No Salta en Interiores: Revisión de Condensador y Pilas"],
    ["fotos-movidas-o-con-fantasma", "Cómo Evitar Fotos Trepidadas o con Efecto Fantasma por Poca Luz"],
    ["error-paralaje-retratos-descentrados", "Cómo Corregir el Error de Paralaje en Retratos Cercanos"],
    ["fotos-demasiado-frias-tono-azulado", "Por Qué Salen Fotos con Tono Frío Azulado en Invierno"],
    ["fotos-calidas-tono-rojizo-calor", "Cómo Afecta el Calor Extremo (> 30 °C) al Color de tus Fotos"],
    ["fotos-sin-revelar-en-las-esquinas", "Por Qué las Esquinas Salen Sin Revelar (Químico Seco o Caducado)"],
    ["digitalizar-sin-reflejos-movil", "Cómo Digitalizar Fotos Instantáneas sin Reflejos con el Celular"],
  ];
  const troubleshootSystems = [
    ["Instax Mini 12 y 11", "instax mini 12 11"],
    ["Instax Mini 9 y 8", "instax mini 9 8"],
    ["Instax Mini Evo y LiPlay", "instax mini evo liplay"],
    ["Instax Square SQ1 y SQ40", "instax square sq1 sq40"],
    ["Instax Wide 300 y 400", "instax wide 300 400"],
    ["Polaroid Now y Now+", "polaroid now"],
    ["Polaroid Go Gen 2", "polaroid go"],
    ["Polaroid 600 Vintage", "polaroid 600 vintage"],
    ["Kodak Mini Shot 4PASS", "kodak mini shot 4pass"],
    ["Impresoras Instax Link y ZINK", "impresora instax link zink"],
  ];
  for (const [isSlug, isTitle] of troubleshootIssues) {
    for (const [sysName, sysKw] of troubleshootSystems) {
      addItem(
        "guias-y-soluciones",
        "informational",
        `${isSlug}-en-${sysName}`,
        `${isTitle} en ${sysName}: Solución Paso a Paso`,
        `${isSlug.replace(/-/g, " ")} ${sysKw}`
      );
    }
  }

  // Verificar cuotas exactas
  for (const [cat, q] of Object.entries(QUOTAS)) {
    const gotTx = buckets[cat].tx.length;
    const gotInf = buckets[cat].inf.length;
    if (gotTx !== q.tx || gotInf !== q.inf) {
      throw new Error(`Cuota incumplida en ${cat}: TX ${gotTx}/${q.tx}, IN ${gotInf}/${q.inf}`);
    }
  }
  return buckets;
}

const buckets = buildClusterTopics();

// ---------- Construcción de Ola Inicial (20% = 320: 160 TX [20 img] + 160 IN) y Bóveda (80% = 1,280) ----------
const cats = Object.keys(QUOTAS);
const day1Tx = [];
const day1Inf = [];
const vaultTxQueues = Object.fromEntries(cats.map((c) => [c, []]));
const vaultInfQueues = Object.fromEntries(cats.map((c) => [c, []]));

// Primero los 20 flagship con imagen van obligatoriamente a day1Tx
for (const c of cats) {
  for (const item of buckets[c].tx) {
    if (item.requiresImage) day1Tx.push(item);
    else vaultTxQueues[c].push(item);
  }
  for (const item of buckets[c].inf) {
    vaultInfQueues[c].push(item);
  }
}

// Completar hasta 160 TX en Día 1 en Round-Robin entre los 7 silos
let r = 0;
while (day1Tx.length < 160) {
  const c = cats[r % cats.length];
  if (vaultTxQueues[c].length) day1Tx.push(vaultTxQueues[c].shift());
  r++;
}
// Completar 160 IN en Día 1 en Round-Robin entre los 7 silos
r = 0;
while (day1Inf.length < 160) {
  const c = cats[r % cats.length];
  if (vaultInfQueues[c].length) day1Inf.push(vaultInfQueues[c].shift());
  r++;
}

// Armar cola unificada de Bóveda (1,280 artículos: 640 TX + 640 IN) en estricto Round-Robin entre silos y tipos
const vaultOrdered = [];
let idxTx = 0;
let idxInf = 0;
while (vaultOrdered.length < 1280) {
  // 1 TX de silo rotativo
  for (let tries = 0; tries < cats.length; tries++) {
    const c = cats[(idxTx++) % cats.length];
    if (vaultTxQueues[c].length) {
      vaultOrdered.push(vaultTxQueues[c].shift());
      break;
    }
  }
  if (vaultOrdered.length >= 1280) break;
  // 1 IN de silo rotativo
  for (let tries = 0; tries < cats.length; tries++) {
    const c = cats[(idxInf++) % cats.length];
    if (vaultInfQueues[c].length) {
      vaultOrdered.push(vaultInfQueues[c].shift());
      break;
    }
  }
}

// Asignar fechas diarias uniformes a los 1,280 de bóveda:
// 240 días (2026-12-13 -> 2027-08-09): cada bloque de 3 días libera [5, 5, 6] = 16 artículos => 160 cada 30 días = 10% mensual exacto!
function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const finalPlan = [];
// Orden en data/seo-plan.json:
// 1) Los 20 con requiresImage: true
// 2) Resto de Ola Inicial Día 1 (300 artículos, alternando TX/IN)
// 3) Los 1,280 de bóveda en orden cronológico estricto de releaseAt
const flagshipList = day1Tx.filter((x) => x.requiresImage);
const otherDay1Tx = day1Tx.filter((x) => !x.requiresImage);

for (const item of flagshipList) {
  finalPlan.push({ ...item, seoStatus: "indexed", releaseAt: LAUNCH });
}
const maxLen = Math.max(otherDay1Tx.length, day1Inf.length);
for (let i = 0; i < maxLen; i++) {
  if (otherDay1Tx[i]) finalPlan.push({ ...otherDay1Tx[i], seoStatus: "indexed", releaseAt: LAUNCH });
  if (day1Inf[i]) finalPlan.push({ ...day1Inf[i], seoStatus: "indexed", releaseAt: LAUNCH });
}

let ptr = 0;
for (let dayOffset = 1; dayOffset <= 240; dayOffset++) {
  const quotaToday = dayOffset % 3 === 0 ? 6 : 5; // 20*5 + 10*6 = 160 cada 30 días
  const releaseAt = addDays(LAUNCH, dayOffset);
  for (let k = 0; k < quotaToday && ptr < vaultOrdered.length; k++) {
    finalPlan.push({ ...vaultOrdered[ptr++], seoStatus: "vault", releaseAt });
  }
}

if (ptr !== vaultOrdered.length || finalPlan.length !== 1600) {
  throw new Error(`Error de calendario: ptr=${ptr}, vault=${vaultOrdered.length}, total=${finalPlan.length}`);
}

const outPath = path.join(ROOT, "data", "seo-plan.json");
fs.writeFileSync(outPath, finalPlan.map((o) => JSON.stringify(o)).join("\n") + "\n");
console.log(`✓ Generado data/seo-plan.json con ${finalPlan.length} artículos (320 Día-1 [20 img] + 1,280 bóveda hasta ${finalPlan[finalPlan.length - 1].releaseAt})`);
