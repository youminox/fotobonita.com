import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// FotoBonita.com · Chat IA (gpt-4o-mini por defecto) + Amazon Creators API ES · Conversaciones registradas en charlielingan.com
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://fotobonita.com";
const SOURCE_DOMAIN = "fotobonita.com";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const AMAZON_TAG_ES = "charlielingan-21";
const AMAZON_TAG_US = "charlielingan-20";
const AMAZON_PRODUCTS_URL = `${(SUPABASE_URL || "https://ehwjvuhbimqakvzqbvvg.supabase.co").replace(/\/+$/, "")}/functions/v1/amazon-products`;
const AMAZON_SEARCH_TIMEOUT_MS = 2200;

const WELCOME =
  "¡Hola! Soy el asistente de FotoBonita. Te ayudo a elegir cámara instantánea Instax o Polaroid, impresora portátil para tu celular, saber qué cartucho es compatible y resolver fallos de impresión. ¿En qué te ayudo hoy?";

type AmazonRegion = "ES" | "US";

interface ArticleRow {
  slug: string;
  title: string;
  category: string;
  category_name: string;
  excerpt: string | null;
  featured_image: string | null;
  read_time: string | null;
  search_text: string | null;
}

interface ArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface CuratedProduct {
  id: string;
  name: string;
  badge: string;
  queryEs: string;
  queryUs: string;
  specs: string;
  categoryType: "camera" | "printer" | "film" | "accessory" | "kids";
  matchPhrases: string[];
  cacheTitleHint: string;
}

interface RecommendedProduct {
  id: string;
  asin: string | null;
  title: string;
  badge: string;
  url: string;
  image_url: string | null;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string | null;
  live: boolean;
  region: AmazonRegion;
  specs: string;
}

interface AmazonCacheItem {
  asin?: string | null;
  title?: string | null;
  detail_page_url?: string | null;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  availability_type?: string | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

const CURATED_PRODUCTS: CuratedProduct[] = [
  {
    id: "canon-selphy-cp1500",
    name: "Canon SELPHY CP1500",
    badge: "Calidad laboratorio 10×15",
    queryEs: "Canon SELPHY CP1500 impresora fotografica",
    queryUs: "Canon SELPHY CP1500 compact photo printer",
    specs: "Sublimación térmica 100 años durabilidad · WiFi + USB-C + SD · Copias 10×15 cm",
    categoryType: "printer",
    matchPhrases: ["canon selphy cp1500", "selphy cp1500", "cp1500", "selphy"],
    cacheTitleHint: "SELPHY CP1500",
  },
  {
    id: "kodak-mini-3-retro",
    name: "Kodak Mini 3 Retro (4PASS)",
    badge: "Mejor impresora cuadrada 4PASS",
    queryEs: "Kodak Mini 3 Retro impresora fotografica portatil 4PASS",
    queryUs: "Kodak Mini 3 Retro 4PASS portable photo printer",
    specs: "Impresora Bluetooth sublimación 4PASS · Copias 76×76 mm laminadas · Costo bajo por foto",
    categoryType: "printer",
    matchPhrases: ["kodak mini 3 retro", "mini 3 retro", "kodak mini 3", "kodak 4pass"],
    cacheTitleHint: "Kodak Mini 3",
  },
  {
    id: "kodak-mini-shot-3-retro",
    name: "Kodak Mini Shot 3 Retro (4PASS)",
    badge: "Cámara + impresora 4PASS",
    queryEs: "Kodak Mini Shot 3 Retro camara instantanea",
    queryUs: "Kodak Mini Shot 3 Retro 4PASS camera",
    specs: "Cámara + impresora Bluetooth · Sublimación 4PASS 76×76 mm · Pantalla LCD · USB-C",
    categoryType: "camera",
    matchPhrases: ["kodak mini shot 3 retro", "mini shot 3", "kodak mini shot"],
    cacheTitleHint: "Mini Shot 3",
  },
  {
    id: "instax-mini-12",
    name: "Fujifilm Instax Mini 12",
    badge: "Más vendida calidad-precio",
    queryEs: "Fujifilm Instax Mini 12 camara instantanea",
    queryUs: "Fujifilm Instax Mini 12 instant camera",
    specs: "Película Instax Mini 54×86 mm · Exposición automática · Modo close-up · 2 pilas AA",
    categoryType: "camera",
    matchPhrases: ["instax mini 12", "mini 12", "fujifilm mini 12"],
    cacheTitleHint: "Instax Mini 12",
  },
  {
    id: "instax-mini-evo",
    name: "Fujifilm Instax Mini Evo (Híbrida)",
    badge: "Top híbrida con pantalla",
    queryEs: "Fujifilm Instax Mini Evo camara hibrida",
    queryUs: "Fujifilm Instax Mini Evo hybrid instant camera",
    specs: "100 combinaciones lente/filtro · Eliges qué imprimir · Impresora Bluetooth móvil · USB-C",
    categoryType: "camera",
    matchPhrases: ["instax mini evo", "mini evo", "hibrida instax"],
    cacheTitleHint: "Mini Evo",
  },
  {
    id: "instax-mini-link-3",
    name: "Fujifilm Instax Mini Link 3",
    badge: "Mejor impresora portátil",
    queryEs: "Fujifilm Instax Mini Link 3 impresora portatil",
    queryUs: "Fujifilm Instax Mini Link 3 smartphone printer",
    specs: "Imprime en película química Instax Mini (15 s) · App collage/AR · Bluetooth · USB-C",
    categoryType: "printer",
    matchPhrases: ["instax mini link 3", "mini link 3", "instax mini link", "mini link"],
    cacheTitleHint: "Mini Link 3",
  },
  {
    id: "canon-selphy-qx20",
    name: "Canon SELPHY Square QX20",
    badge: "Portátil sublimación cuadrada",
    queryEs: "Canon SELPHY QX20 impresora fotografica portatil",
    queryUs: "Canon SELPHY QX20 compact photo printer",
    specs: "Sublimación D2T2 con capa protectora · Formato cuadrado 72×85 mm · WiFi + USB-C",
    categoryType: "printer",
    matchPhrases: ["canon selphy qx20", "selphy qx20", "qx20", "qx10"],
    cacheTitleHint: "SELPHY QX20",
  },
  {
    id: "canon-zoemini-2",
    name: "Canon Zoemini 2 (ZINK)",
    badge: "Ultraligera de bolsillo",
    queryEs: "Canon Zoemini 2 impresora portatil",
    queryUs: "Canon IVY 2 Mini Photo Printer ZINK",
    specs: "Papel ZINK 50×76 mm adhesivo · Solo 177 g · Carga rápida USB-C · Sin tinta",
    categoryType: "printer",
    matchPhrases: ["canon zoemini 2", "zoemini 2", "zoemini", "canon ivy"],
    cacheTitleHint: "Zoemini 2",
  },
  {
    id: "polaroid-hi-print-2",
    name: "Polaroid Hi-Print Gen 2",
    badge: "Colores vivos adhesivos",
    queryEs: "Polaroid Hi-Print Gen 2 impresora portatil",
    queryUs: "Polaroid Hi-Print Gen 2 pocket photo printer",
    specs: "Sublimación térmica 54×86 mm con reverso adhesivo · Bluetooth USB-C",
    categoryType: "printer",
    matchPhrases: ["polaroid hi-print", "hi-print", "hiprint"],
    cacheTitleHint: "Hi-Print",
  },
  {
    id: "kodak-dock-plus",
    name: "Kodak Dock Plus 4PASS",
    badge: "Más barata por copia 10×15",
    queryEs: "Kodak Dock Plus 4PASS impresora fotografica",
    queryUs: "Kodak Dock Plus 4PASS instant photo printer",
    specs: "Imprime 10×15 cm laminadas · Base de carga móvil + Bluetooth · Bajo costo por foto",
    categoryType: "printer",
    matchPhrases: ["kodak dock plus", "dock plus", "kodak dock"],
    cacheTitleHint: "Dock Plus",
  },
  {
    id: "xiaomi-pocket-photo-printer",
    name: "Xiaomi Mi Portable Photo Printer",
    badge: "Opción económica ZINK",
    queryEs: "Xiaomi Portable Photo Printer impresora bolsillo",
    queryUs: "Xiaomi Mi Portable Photo Printer ZINK",
    specs: "Papel ZINK 2×3\" adhesivo · Fotos AR con vídeo · Bluetooth",
    categoryType: "printer",
    matchPhrases: ["xiaomi portable photo printer", "xiaomi pocket", "impresora xiaomi"],
    cacheTitleHint: "Xiaomi",
  },
  {
    id: "instax-mini-99",
    name: "Fujifilm Instax Mini 99",
    badge: "Mejor analógica creativa",
    queryEs: "Fujifilm Instax Mini 99 camara instantanea",
    queryUs: "Fujifilm Instax Mini 99 instant camera",
    specs: "6 efectos LED internos · Control de brillo +/- · Viñeteado manual · Batería recargable",
    categoryType: "camera",
    matchPhrases: ["instax mini 99", "mini 99"],
    cacheTitleHint: "Mini 99",
  },
  {
    id: "instax-sq1",
    name: "Fujifilm Instax Square SQ1",
    badge: "Formato cuadrado fácil",
    queryEs: "Fujifilm Instax Square SQ1 camara",
    queryUs: "Fujifilm Instax Square SQ1 instant camera",
    specs: "Película Square 72×86 mm · Exposición automática · Espejo selfie",
    categoryType: "camera",
    matchPhrases: ["instax square sq1", "instax sq1", "sq1"],
    cacheTitleHint: "SQ1",
  },
  {
    id: "instax-wide-400",
    name: "Fujifilm Instax Wide 400",
    badge: "Mejor formato panorámico",
    queryEs: "Fujifilm Instax Wide 400 camara instantanea",
    queryUs: "Fujifilm Instax Wide 400 instant camera",
    specs: "Película Wide 108×86 mm · Temporizador analógico · Ideal grupos y bodas",
    categoryType: "camera",
    matchPhrases: ["instax wide 400", "wide 400", "instax wide"],
    cacheTitleHint: "Wide 400",
  },
  {
    id: "instax-wide-link",
    name: "Fujifilm Instax Link Wide",
    badge: "Impresora gran formato",
    queryEs: "Fujifilm Instax Link Wide impresora",
    queryUs: "Fujifilm Instax Link Wide smartphone printer",
    specs: "Película Instax Wide 108×86 mm · Modo Rich y Natural · 100 impresiones/carga",
    categoryType: "printer",
    matchPhrases: ["instax link wide", "link wide"],
    cacheTitleHint: "Link Wide",
  },
  {
    id: "polaroid-now-gen2",
    name: "Polaroid Now Gen 2 (i-Type)",
    badge: "Icónica Polaroid clásica",
    queryEs: "Polaroid Now Gen 2 camara instantanea",
    queryUs: "Polaroid Now Gen 2 i-Type instant camera",
    specs: "Formato clásico 88×107 mm · Autofocus doble lente · USB-C · i-Type y 600",
    categoryType: "camera",
    matchPhrases: ["polaroid now gen 2", "polaroid now", "camara polaroid"],
    cacheTitleHint: "Polaroid Now",
  },
  {
    id: "polaroid-go-gen2",
    name: "Polaroid Go Gen 2",
    badge: "Polaroid de bolsillo",
    queryEs: "Polaroid Go Gen 2 camara instantanea",
    queryUs: "Polaroid Go Gen 2 mini instant camera",
    specs: "Copias mini 53,9×66,6 mm · Espejo selfie + temporizador · USB-C",
    categoryType: "camera",
    matchPhrases: ["polaroid go gen 2", "polaroid go"],
    cacheTitleHint: "Polaroid Go",
  },
  {
    id: "instax-mini-film-40",
    name: "Pack Ahorro Fujifilm Instax Mini (40 fotos)",
    badge: "Mejor precio por foto",
    queryEs: "Fujifilm Instax Mini pelicula pack 40 fotos",
    queryUs: "Fujifilm Instax Mini instant film 40 pack",
    specs: "4 cartuchos de 10 fotos (54×86 mm) · ISO 800 · Compatible Mini 9/11/12/40/99/Evo/Link",
    categoryType: "film",
    matchPhrases: ["pelicula instax mini", "cartucho instax mini", "papel instax mini", "pack instax mini"],
    cacheTitleHint: "Instax Mini",
  },
  {
    id: "instax-square-film-20",
    name: "Fujifilm Instax Square Pack 20 Fotos",
    badge: "Formato cuadrado 72×86 mm",
    queryEs: "Fujifilm Instax Square pelicula 20 fotos",
    queryUs: "Fujifilm Instax Square instant film 20 pack",
    specs: "2 cartuchos de 10 fotos cuadradas · Compatible SQ1, SQ6, SQ40 y Square Link",
    categoryType: "film",
    matchPhrases: ["pelicula instax square", "cartucho instax square", "papel square"],
    cacheTitleHint: "Instax Square",
  },
  {
    id: "instax-wide-film-20",
    name: "Fujifilm Instax Wide Pack 20 Fotos",
    badge: "Formato panorámico 108×86 mm",
    queryEs: "Fujifilm Instax Wide pelicula 20 fotos",
    queryUs: "Fujifilm Instax Wide instant film 20 pack",
    specs: "2 cartuchos × 10 fotos panorámicas · Compatible Wide 300, Wide 400 y Link Wide",
    categoryType: "film",
    matchPhrases: ["pelicula instax wide", "cartucho instax wide", "papel wide"],
    cacheTitleHint: "Instax Wide",
  },
  {
    id: "polaroid-film-itype-doble",
    name: "Polaroid i-Type Color Pack Doble (16 fotos)",
    badge: "Sin batería · Ahorro i-Type",
    queryEs: "Polaroid i-Type pelicula color pack doble 16",
    queryUs: "Polaroid i-Type color instant film double pack 16",
    specs: "2 cartuchos de 8 fotos (88×107 mm) · Para Polaroid Now, Now+, OneStep e I-2",
    categoryType: "film",
    matchPhrases: ["pelicula polaroid", "cartucho polaroid", "i-type", "itype"],
    cacheTitleHint: "Polaroid i-Type",
  },
  {
    id: "polaroid-film-600-color",
    name: "Polaroid 600 Color Film (con batería)",
    badge: "Para Polaroid vintage 600",
    queryEs: "Polaroid 600 pelicula color instantanea",
    queryUs: "Polaroid 600 color instant film",
    specs: "8 fotos con batería integrada · Compatible cámaras vintage serie 600 y Now/I-2",
    categoryType: "film",
    matchPhrases: ["polaroid 600", "cartucho 600", "pelicula 600"],
    cacheTitleHint: "Polaroid 600",
  },
  {
    id: "kodak-cartucho-4pass-60",
    name: "Cartucho Kodak 4PASS Pack 60 Fotos",
    badge: "Sublimación laminada económica",
    queryEs: "Kodak 4PASS cartucho 60 hojas",
    queryUs: "Kodak 4PASS film cartridge 60 sheets",
    specs: "60 copias resistentes al agua y huellas · Compatible Mini Shot 2/3 Retro y Mini 2/3 Retro",
    categoryType: "film",
    matchPhrases: ["cartucho kodak", "papel kodak", "recambio kodak 4pass", "4pass 60"],
    cacheTitleHint: "4PASS",
  },
  {
    id: "camara-infantil-termica",
    name: "Cámara Instantánea Infantil Térmica (Sin Tinta)",
    badge: "Regalo top niños 4–10 años",
    queryEs: "camara instantanea infantil impresion termica sin tinta",
    queryUs: "kids instant print camera thermal paper zero ink",
    specs: "Impresión térmica B/N (0,02 €/foto) · Rollos sin BPA · Vídeo 1080p",
    categoryType: "kids",
    matchPhrases: ["camara infantil", "camara para ninos", "termica sin tinta", "nino", "nina"],
    cacheTitleHint: "infantil",
  },
  {
    id: "album-instax-mini-128",
    name: "Álbum 128 Fotos Instax Mini (Libre de Ácido)",
    badge: "Protección UV y polvo",
    queryEs: "album fotos instax mini 128 bolsillos",
    queryUs: "instax mini photo album 128 pockets",
    specs: "Bolsillos exactos 54×86 mm · Compatible Instax Mini y ZINK 2×3\"",
    categoryType: "accessory",
    matchPhrases: ["album instax", "album fotos", "guardar fotos"],
    cacheTitleHint: "Album Instax",
  },
];

function calculateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (model.includes("mini")) return Number((promptTokens * 0.00000015 + completionTokens * 0.0000006).toFixed(6));
  return Number((promptTokens * 0.0000025 + completionTokens * 0.00001).toFixed(6));
}

const norm = (s: string) =>
  (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

const STOPWORDS = new Set([
  "como", "cual", "cuales", "que", "quien", "donde", "cuando", "por", "para", "con", "sin",
  "una", "uno", "unos", "unas", "los", "las", "del", "al", "hola", "buenas", "quiero", "puedo",
  "saber", "dime", "favor", "recomienda", "mejor", "mejores", "sobre", "este", "esta", "mas",
  "muy", "hay", "tiene", "son", "todo", "toda", "guia", "pagina", "foto", "fotos", "camara",
]);

const extractTokens = (text: string) =>
  Array.from(new Set(norm(text).split(" ").filter((w) => w.length >= 3 && !STOPWORDS.has(w))));

function buildAmazonSearchUrl(query: string, region: AmazonRegion): string {
  const domain = region === "ES" ? "amazon.es" : "amazon.com";
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  return `https://www.${domain}/s?k=${encodeURIComponent(query)}&tag=${tag}`;
}

function applyPartnerTag(rawUrl: string | null | undefined, fallbackQuery: string, region: AmazonRegion): string {
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  if (!rawUrl) return buildAmazonSearchUrl(fallbackQuery, region);
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.set("tag", tag);
    return parsed.toString();
  } catch {
    return buildAmazonSearchUrl(fallbackQuery, region);
  }
}

function toFallbackRecommended(item: CuratedProduct, region: AmazonRegion): RecommendedProduct {
  return {
    id: item.id,
    asin: null,
    title: item.name,
    badge: item.badge,
    url: buildAmazonSearchUrl(region === "ES" ? item.queryEs : item.queryUs, region),
    image_url: null,
    price_display: null,
    list_price_display: null,
    savings_percentage: null,
    in_stock: false,
    is_out_of_stock: false,
    fetched_at: null,
    live: false,
    region,
    specs: item.specs,
  };
}

function selectCuratedProducts(userMessage: string, assistantReply = "", maxProducts = 3): CuratedProduct[] {
  const msgNorm = norm(userMessage);
  const replyNorm = norm(assistantReply);
  const msgTokens = extractTokens(userMessage);
  const replyTokens = extractTokens(assistantReply);

  const wantsPrinter = /\b(impresora|imprimir|movil|celular|selphy|zoemini|hi print|hiprint|dock|4pass|zink|link)\b/.test(msgNorm);
  const wantsFilm = /\b(cartucho|pelicula|papel|recambio|hojas|pack|carrete)\b/.test(msgNorm);
  const wantsKids = /\b(nino|ninos|nina|ninas|infantil|hijos|termica)\b/.test(msgNorm);
  const wantsAlbum = /\b(album|funda|guardar|colgar|accesorio|marco)\b/.test(msgNorm);
  const hasCommercialIntent =
    /\b(comprar|amazon|precio|oferta|recomienda|recomiendas|mejor|mejores|cual elegir|comparativa|vs|entre|vale la pena|regalo|impresora|camara|cartucho|pelicula|instax|polaroid|kodak|selphy|zoemini)\b/.test(
      msgNorm
    );

  const scored: { item: CuratedProduct; score: number }[] = [];
  for (const item of CURATED_PRODUCTS) {
    let score = 0;
    for (const phrase of item.matchPhrases) {
      const p = norm(phrase);
      if (p && msgNorm.includes(p)) score += 14;
      else if (p && replyNorm.includes(p)) score += 6;
    }

    const nameNorm = norm(item.name);
    const hay = norm(`${item.name} ${item.badge} ${item.specs} ${item.queryEs}`);
    for (const tk of msgTokens) {
      if (nameNorm.includes(tk)) score += 3;
      else if (hay.includes(tk)) score += 1;
    }
    for (const tk of replyTokens) {
      if (nameNorm.includes(tk)) score += 1.2;
    }

    if (wantsPrinter && item.categoryType === "printer") score += 2.5;
    if (wantsFilm && item.categoryType === "film") score += 2.5;
    if (wantsKids && item.categoryType === "kids") score += 4;
    if (wantsAlbum && item.categoryType === "accessory") score += 3;

    if (score >= 3) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 0) {
    return scored.slice(0, maxProducts).map((s) => s.item);
  }

  if (hasCommercialIntent) {
    if (wantsPrinter) {
      return CURATED_PRODUCTS.filter((p) =>
        ["canon-selphy-cp1500", "kodak-mini-3-retro", "instax-mini-link-3"].includes(p.id)
      ).slice(0, maxProducts);
    }
    if (wantsFilm) {
      return CURATED_PRODUCTS.filter((p) =>
        ["instax-mini-film-40", "polaroid-film-itype-doble", "kodak-cartucho-4pass-60"].includes(p.id)
      ).slice(0, maxProducts);
    }
    return CURATED_PRODUCTS.filter((p) =>
      ["instax-mini-12", "instax-mini-evo", "polaroid-now-gen2"].includes(p.id)
    ).slice(0, maxProducts);
  }

  return [];
}

function hydrateFromAmazonItem(
  curated: CuratedProduct,
  raw: AmazonCacheItem,
  region: AmazonRegion
): RecommendedProduct {
  const avail = String(raw.availability_type || "").toUpperCase();
  const isOut =
    raw.is_out_of_stock === true ||
    avail === "OUT_OF_STOCK" ||
    avail === "UNAVAILABLE" ||
    avail === "PREORDER_UNAVAILABLE";
  const inStock =
    !isOut &&
    (raw.in_stock === true ||
      avail === "IN_STOCK" ||
      avail === "IN_STOCK_SCARCE" ||
      Boolean(raw.price_display));

  const imageUrl = raw.image_large_url || raw.image_medium_url || null;
  const priceDisplay = region === "ES" ? raw.price_display || null : null;
  const listPriceDisplay = region === "ES" ? raw.list_price_display || null : null;
  const savingsPct =
    region === "ES" && typeof raw.savings_percentage === "number"
      ? raw.savings_percentage
      : null;

  return {
    id: curated.id,
    asin: raw.asin || null,
    title: curated.name,
    badge: curated.badge,
    url: applyPartnerTag(raw.detail_page_url, curated.queryEs, region),
    image_url: imageUrl,
    price_display: priceDisplay,
    list_price_display: listPriceDisplay,
    savings_percentage: savingsPct,
    in_stock: inStock,
    is_out_of_stock: isOut,
    fetched_at: raw.fetched_at || null,
    live: region === "ES" && Boolean(priceDisplay || imageUrl),
    region,
    specs: curated.specs,
  };
}

async function lookupCachedAmazonEs(curated: CuratedProduct): Promise<AmazonCacheItem | null> {
  const nowIso = new Date().toISOString();
  const queryKey = `all:${curated.queryEs.trim().toLowerCase()}`;

  try {
    const { data: searchRow } = await supabase
      .from("amazon_search_cache")
      .select("items")
      .eq("country", "ES")
      .eq("query_key", queryKey)
      .eq("partner_tag", AMAZON_TAG_ES)
      .gt("expires_at", nowIso)
      .maybeSingle();

    if (searchRow && Array.isArray(searchRow.items) && searchRow.items.length > 0) {
      const items = searchRow.items as AmazonCacheItem[];
      const preferred = items.find((it) => it.in_stock && !it.is_out_of_stock) || items[0];
      if (preferred) return preferred;
    }

    if (curated.cacheTitleHint) {
      const { data: prodRow } = await supabase
        .from("amazon_products_cache")
        .select(
          "asin,title,detail_page_url,image_large_url,image_medium_url,price_display,list_price_display,savings_percentage,availability_type,fetched_at"
        )
        .eq("country", "ES")
        .eq("partner_tag", AMAZON_TAG_ES)
        .ilike("title", `%${curated.cacheTitleHint}%`)
        .gt("expires_at", nowIso)
        .order("fetched_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (prodRow) return prodRow as AmazonCacheItem;
    }
  } catch {
    // fallback silencioso
  }
  return null;
}

async function fetchLiveAmazonSearchEs(queryEs: string): Promise<AmazonCacheItem | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AMAZON_SEARCH_TIMEOUT_MS);
  try {
    const res = await fetch(AMAZON_PRODUCTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        action: "search",
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        keywords: queryEs,
        limit: 2,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    if (!data || !Array.isArray(data.results) || data.results.length === 0) return null;
    const results = data.results as AmazonCacheItem[];
    return results.find((it) => it.in_stock && !it.is_out_of_stock) || results[0] || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function enrichRecommendedProducts(
  curatedList: CuratedProduct[],
  region: AmazonRegion
): Promise<RecommendedProduct[]> {
  if (curatedList.length === 0) return [];
  if (region !== "ES") {
    return curatedList.map((item) => toFallbackRecommended(item, "US"));
  }

  const enriched = await Promise.all(
    curatedList.map(async (item): Promise<RecommendedProduct> => {
      try {
        const cached = await lookupCachedAmazonEs(item);
        if (cached) {
          return hydrateFromAmazonItem(item, cached, "ES");
        }
        const liveHit = await fetchLiveAmazonSearchEs(item.queryEs);
        if (liveHit) {
          return hydrateFromAmazonItem(item, liveHit, "ES");
        }
      } catch {
        // fallback silencioso
      }
      return toFallbackRecommended(item, "ES");
    })
  );

  return enriched;
}

let catalogCache: { at: number; rows: ArticleRow[] } | null = null;
async function loadCatalog(): Promise<ArticleRow[]> {
  if (catalogCache && Date.now() - catalogCache.at < 10 * 60 * 1000 && catalogCache.rows.length > 0) {
    return catalogCache.rows;
  }
  const { data } = await supabase
    .from("fotobonita_articles")
    .select("slug, title, category, category_name, excerpt, featured_image, read_time, search_text")
    .eq("active", true)
    .limit(2000);
  const rows = (data || []) as ArticleRow[];
  catalogCache = { at: Date.now(), rows };
  return rows;
}

function findMatchingArticles(rows: ArticleRow[], query: string, limit = 3): ArticleCard[] {
  const tokens = extractTokens(query);
  if (tokens.length === 0 || rows.length === 0) return [];
  const scored: { row: ArticleRow; score: number }[] = [];
  for (const r of rows) {
    const hay = norm(`${r.title} ${r.category_name} ${r.search_text || ""}`);
    const titleNorm = norm(r.title);
    let score = 0;
    for (const tk of tokens) {
      if (titleNorm.includes(tk)) score += 3;
      else if (hay.includes(tk)) score += 1;
    }
    if (score > 0) scored.push({ row: r, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ row }) => ({
    slug: row.slug,
    title: row.title,
    category: row.category,
    categoryName: row.category_name,
    url: `${SITE}/${row.category}/${row.slug}/`,
    readTime: row.read_time || "6 min",
    excerpt: row.excerpt || "",
  }));
}

const jsonResp = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: cfgRow } = await supabase.from("fotobonita_chat_config").select("*").eq("id", "default").maybeSingle();
    const config = cfgRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.35,
      max_messages_per_session: 30,
      daily_budget_usd: 5.0,
      welcome_message: WELCOME,
      custom_instructions: "",
    };
    const publicConfig = {
      is_enabled: config.is_enabled,
      ai_model: ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini",
      welcome_message: config.welcome_message,
    };

    if (req.method === "GET") return jsonResp(publicConfig);
    const body = await req.json().catch(() => ({}));
    if (body.mode === "config") return jsonResp(publicConfig);

    if (body.mode === "sync_articles") {
      const authHeader = req.headers.get("authorization") || "";
      const syncSecret = Deno.env.get("SYNC_ARTICLES_SECRET") || SUPABASE_SERVICE_ROLE_KEY;
      const provided = String(body.secret || authHeader.replace(/^Bearer\s+/i, "")).trim();
      if (!syncSecret || provided !== syncSecret) {
        return jsonResp({ error: "Unauthorized" }, 401);
      }
      const incoming = Array.isArray(body.articles) ? body.articles : [];
      if (incoming.length > 0) {
        await supabase.from("fotobonita_articles").upsert(incoming, { onConflict: "slug" });
        catalogCache = null;
      }
      return jsonResp({ ok: true, synced: incoming.length });
    }

    if (body.mode === "track_click") {
      const targetUrl = String(body.target_url || "").slice(0, 500);
      if (targetUrl) {
        await supabase.from("fotobonita_chat_clicks").insert({
          session_id: body.session_id || null,
          visitor_id: String(body.visitor_id || "").slice(0, 120) || null,
          article_slug: String(body.article_slug || "").slice(0, 200) || null,
          article_title: String(body.article_title || "").slice(0, 240) || null,
          category: String(body.category || "").slice(0, 100) || null,
          target_url: targetUrl,
          page_url: String(body.page_url || SITE).slice(0, 500),
        });
        if (body.session_id) {
          const { data: sRow } = await supabase
            .from("fotobonita_chat_sessions")
            .select("clicks_count, clicked_urls")
            .eq("id", body.session_id)
            .maybeSingle();
          if (sRow) {
            const urls = Array.isArray(sRow.clicked_urls) ? [...sRow.clicked_urls, targetUrl] : [targetUrl];
            await supabase
              .from("fotobonita_chat_sessions")
              .update({ clicks_count: (sRow.clicks_count || 0) + 1, clicked_urls: urls.slice(-20) })
              .eq("id", body.session_id);
          }
        }
      }
      return jsonResp({ ok: true });
    }

    if (!config.is_enabled) {
      return jsonResp({
        reply: "El asistente está pausado temporalmente. Explora nuestras guías de cámaras Instax, Polaroid e impresoras portátiles desde el menú superior.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 800);
    if (!userMessage) return jsonResp({ error: "Mensaje vacío" }, 400);
    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || `${SITE}/`).slice(0, 500);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);
    const region: AmazonRegion =
      String(body.region || "ES").trim().toUpperCase() === "US" ? "US" : "ES";

    const utcMidnight = new Date();
    utcMidnight.setUTCHours(0, 0, 0, 0);
    const { data: todaySessions } = await supabase
      .from("fotobonita_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", utcMidnight.toISOString());
    const spentToday = (todaySessions || []).reduce(
      (acc: number, row: { estimated_cost_usd: number }) => acc + Number(row.estimated_cost_usd || 0),
      0
    );
    if (spentToday >= Number(config.daily_budget_usd || 5.0)) {
      return jsonResp({
        reply: "Hemos alcanzado el límite diario de consultas del asistente. Puedes usar nuestra calculadora de cartuchos y costo por foto en la portada.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }
    const activeModel = ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini";

    let sessionId: string | null = body.session_id || null;
    let sessionRow: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data } = await supabase.from("fotobonita_chat_sessions").select("*").eq("id", sessionId).maybeSingle();
      if (data) sessionRow = data;
      else sessionId = null;
    }
    if (!sessionId) {
      const { data: created } = await supabase
        .from("fotobonita_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          model_used: activeModel,
        })
        .select("*")
        .single();
      sessionRow = created;
      sessionId = created?.id || null;
    }

    const currentMsgCount = Number(sessionRow?.messages_count || 0);
    if (currentMsgCount >= Number(config.max_messages_per_session || 30)) {
      return jsonResp({
        session_id: sessionId,
        reply: "Has alcanzado el máximo de mensajes de esta sesión. Puedes consultar nuestras comparativas o abrir una nueva sesión más tarde.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    const [{ data: historyRows }, catalog] = await Promise.all([
      sessionId
        ? supabase
            .from("fotobonita_chat_messages")
            .select("role, content")
            .eq("session_id", sessionId)
            .order("created_at", { ascending: true })
            .limit(12)
        : Promise.resolve({ data: [] }),
      loadCatalog(),
    ]);

    const matched = findMatchingArticles(catalog, userMessage, 3);
    const contextArticles = matched
      .map((a) => `- [${a.title}](${a.url}) (${a.categoryName}): ${a.excerpt}`)
      .join("\n");

    const preSelectedCurated = selectCuratedProducts(userMessage, "", 3);
    const preEnrichedPromise =
      preSelectedCurated.length > 0
        ? enrichRecommendedProducts(preSelectedCurated, region)
        : Promise.resolve<RecommendedProduct[]>([]);

    const systemPrompt = `Eres el asesor experto de FotoBonita.com en español, especializado en fotografía instantánea (Fujifilm Instax Mini/Square/Wide, Polaroid Now/Now+/Go/I-2, Kodak Mini Shot/Printomatic, Lomography), impresoras fotográficas portátiles (Instax Link, Canon Selphy CP1500/QX20, Zoemini, Polaroid Hi-Print, Kodak Mini 3 Retro/Dock Plus, Xiaomi), compatibilidad exacta de cartuchos/películas (medidas en mm, 10 fotos en Instax vs 8 en Polaroid, i-Type vs 600 vs SX-70, ZINK vs 4PASS), cámaras infantiles térmicas y solución de fallos (luces LED parpadeantes, fotos blancas/negras/borrosas, rodillos, viajes con rayos X).

Reglas de respuesta:
- Responde siempre en español claro, directo y práctico (máximo 150 palabras salvo comparativa puntual).
- Da datos técnicos reales (medidas en mm, número de fotos por cartucho, costo aproximado por foto, tipo de batería AA vs USB-C).
- No inventes precios exactos de Amazon; las tarjetas de producto mostrarán los precios en vivo cuando estén disponibles.
- Si hay guías relevantes en FotoBonita, enlázalas con markdown [Título](URL).
- Termina sugiriendo 2 preguntas cortas de seguimiento.
${config.custom_instructions ? `\nInstrucciones extra:\n${config.custom_instructions}` : ""}
${contextArticles ? `\nGuías relevantes del sitio:\n${contextArticles}` : ""}`;

    const messagesPayload = [
      { role: "system", content: systemPrompt },
      ...(historyRows || []).map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
      { role: "user", content: userMessage },
    ];

    const [oaRes, preEnrichedProducts] = await Promise.all([
      fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: activeModel,
          temperature: Number(config.temperature ?? 0.35),
          max_tokens: 450,
          messages: messagesPayload,
        }),
      }),
      preEnrichedPromise,
    ]);

    const oaJson = await oaRes.json();
    const reply =
      oaJson?.choices?.[0]?.message?.content?.trim() ||
      "Puedo ayudarte a elegir entre Instax Mini, Polaroid o una impresora portátil para tu celular. ¿Qué formato de foto o presupuesto tienes en mente?";
    const promptTokens = Number(oaJson?.usage?.prompt_tokens || 0);
    const completionTokens = Number(oaJson?.usage?.completion_tokens || 0);
    const totalTokens = promptTokens + completionTokens;
    const costUsd = calculateCostUsd(activeModel, promptTokens, completionTokens);

    let recommendedProducts = preEnrichedProducts;
    if (recommendedProducts.length === 0) {
      const postSelected = selectCuratedProducts(userMessage, reply, 2);
      if (postSelected.length > 0) {
        recommendedProducts = await enrichRecommendedProducts(postSelected, region);
      }
    }

    const suggestedOptions = [
      "¿Qué cartucho usa mi cámara?",
      "Instax Mini 12 vs Mini Evo",
      "Canon SELPHY CP1500 vs Kodak Mini 3 Retro",
    ];

    if (sessionId) {
      await supabase.from("fotobonita_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
      });
      await supabase.from("fotobonita_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: reply,
        recommended_articles: matched,
        recommended_products: recommendedProducts,
        suggested_options: suggestedOptions,
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        cost_usd: costUsd,
      });
      await supabase
        .from("fotobonita_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: currentMsgCount + 2,
          prompt_tokens: Number(sessionRow?.prompt_tokens || 0) + promptTokens,
          completion_tokens: Number(sessionRow?.completion_tokens || 0) + completionTokens,
          total_tokens: Number(sessionRow?.total_tokens || 0) + totalTokens,
          estimated_cost_usd: Number(sessionRow?.estimated_cost_usd || 0) + costUsd,
          model_used: activeModel,
          recommended_articles: matched,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    if (totalTokens > 0) {
      await supabase.from("token_usage").insert({
        source: SOURCE_DOMAIN,
        content_type: "chat",
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        estimated_cost_usd: costUsd,
      });
    }

    return jsonResp({
      session_id: sessionId,
      reply,
      region,
      recommended_articles: matched,
      recommended_products: recommendedProducts,
      suggested_options: suggestedOptions,
      model: activeModel,
    });
  } catch (err) {
    return jsonResp({ error: String((err as Error).message || err) }, 500);
  }
});
