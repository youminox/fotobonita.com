import { AMAZON_TAG_ES, AMAZON_TAG_US } from "./site";

export type AmazonRegion = "ES" | "US";

export interface ProductRecommendation {
  id: string;
  asin?: string;
  role?: string;
  name?: string;
  badge?: string;
  query?: string;
  specs?: string;
  priceHint?: string;
  categoryType?: "camera" | "printer" | "film" | "accessory" | "kids";
}

export interface CatalogProduct {
  id: string;
  asin?: string;
  name: string;
  badge: string;
  queryEs: string;
  queryUs: string;
  specs: string;
  priceHintEs: string;
  priceHintUs: string;
  categoryType: "camera" | "printer" | "film" | "accessory" | "kids";
}

export const AMAZON_CATALOG: Record<string, CatalogProduct> = {
  "instax-mini-12": {
    id: "instax-mini-12",
    name: "Fujifilm Instax Mini 12",
    badge: "Más vendida calidad-precio",
    queryEs: "Fujifilm Instax Mini 12 camara instantanea",
    queryUs: "Fujifilm Instax Mini 12 instant camera",
    specs: "Película Instax Mini 54×86 mm · Exposición automática · Modo close-up 30–50 cm · 2 pilas AA",
    priceHintEs: "~85–95 €",
    priceHintUs: "~$75–85",
    categoryType: "camera",
  },
  "instax-mini-40": {
    id: "instax-mini-40",
    name: "Fujifilm Instax Mini 40",
    badge: "Diseño clásico retro",
    queryEs: "Fujifilm Instax Mini 40 camara instantanea",
    queryUs: "Fujifilm Instax Mini 40 instant camera",
    specs: "Película Instax Mini · Acabado cuero sintético negro · Modo selfie integrado · 2 pilas AA",
    priceHintEs: "~105–115 €",
    priceHintUs: "~$95–105",
    categoryType: "camera",
  },
  "instax-mini-99": {
    id: "instax-mini-99",
    name: "Fujifilm Instax Mini 99",
    badge: "Mejor analógica creativa",
    queryEs: "Fujifilm Instax Mini 99 camara instantanea",
    queryUs: "Fujifilm Instax Mini 99 instant camera",
    specs: "6 efectos de color LED internos · Control de brillo +/- · Viñeteado manual · Batería recargable",
    priceHintEs: "~190–205 €",
    priceHintUs: "~$195–205",
    categoryType: "camera",
  },
  "instax-mini-evo": {
    id: "instax-mini-evo",
    name: "Fujifilm Instax Mini Evo (Híbrida)",
    badge: "Top híbrida con pantalla",
    queryEs: "Fujifilm Instax Mini Evo camara hibrida",
    queryUs: "Fujifilm Instax Mini Evo hybrid instant camera",
    specs: "100 combinaciones lente/filtro · Eliges qué imprimir · Impresora Bluetooth móvil · USB-C",
    priceHintEs: "~195–215 €",
    priceHintUs: "~$195–210",
    categoryType: "camera",
  },
  "instax-mini-liplay": {
    id: "instax-mini-liplay",
    name: "Fujifilm Instax Mini LiPlay",
    badge: "Híbrida ligera con audio QR",
    queryEs: "Fujifilm Instax Mini LiPlay camara instantanea",
    queryUs: "Fujifilm Instax Mini LiPlay hybrid camera",
    specs: "Pantalla LCD 2,7\" · Imprime con código QR de sonido · Bluetooth · Ultracompacta USB-C",
    priceHintEs: "~165–180 €",
    priceHintUs: "~$160–175",
    categoryType: "camera",
  },
  "instax-sq1": {
    id: "instax-sq1",
    name: "Fujifilm Instax Square SQ1",
    badge: "Formato cuadrado fácil",
    queryEs: "Fujifilm Instax Square SQ1 camara",
    queryUs: "Fujifilm Instax Square SQ1 instant camera",
    specs: "Película Square 72×86 mm · Exposición automática · Espejo selfie · 2 pilas CR2",
    priceHintEs: "~125–139 €",
    priceHintUs: "~$115–130",
    categoryType: "camera",
  },
  "instax-sq40": {
    id: "instax-sq40",
    name: "Fujifilm Instax Square SQ40",
    badge: "Square estética vintage",
    queryEs: "Fujifilm Instax Square SQ40 camara",
    queryUs: "Fujifilm Instax Square SQ40 instant camera",
    specs: "Película Square 72×86 mm · Cuerpo negro texturizado · Exposición auto + selfie · 2 pilas CR2",
    priceHintEs: "~145–155 €",
    priceHintUs: "~$145–155",
    categoryType: "camera",
  },
  "instax-wide-400": {
    id: "instax-wide-400",
    name: "Fujifilm Instax Wide 400",
    badge: "Mejor formato panorámico",
    queryEs: "Fujifilm Instax Wide 400 camara instantanea",
    queryUs: "Fujifilm Instax Wide 400 instant camera",
    specs: "Película Wide 108×86 mm (doble ancho) · Temporizador analógico · Ideal grupos y bodas",
    priceHintEs: "~145–160 €",
    priceHintUs: "~$145–155",
    categoryType: "camera",
  },
  "polaroid-now-gen2": {
    id: "polaroid-now-gen2",
    name: "Polaroid Now Gen 2 (i-Type)",
    badge: "Icónica Polaroid clásica",
    queryEs: "Polaroid Now Gen 2 camara instantanea",
    queryUs: "Polaroid Now Gen 2 i-Type instant camera",
    specs: "Formato clásico 88×107 mm · Doble lente autofocus · Doble exposición · USB-C · Compatible i-Type y 600",
    priceHintEs: "~125–139 €",
    priceHintUs: "~$115–130",
    categoryType: "camera",
  },
  "polaroid-now-plus-gen2": {
    id: "polaroid-now-plus-gen2",
    name: "Polaroid Now+ Gen 2 + 5 Filtros",
    badge: "Control manual por App",
    queryEs: "Polaroid Now Plus Gen 2 camara instantanea",
    queryUs: "Polaroid Now Plus Gen 2 instant camera",
    specs: "Bluetooth App (prioridad apertura, trípode, light painting) · 5 filtros físicos incluidos · USB-C",
    priceHintEs: "~145–165 €",
    priceHintUs: "~$135–150",
    categoryType: "camera",
  },
  "polaroid-go-gen2": {
    id: "polaroid-go-gen2",
    name: "Polaroid Go Gen 2",
    badge: "Polaroid de bolsillo",
    queryEs: "Polaroid Go Gen 2 camara instantanea",
    queryUs: "Polaroid Go Gen 2 mini instant camera",
    specs: "Copias mini 53,9×66,6 mm · Espejo selfie + temporizador · Doble exposición · USB-C",
    priceHintEs: "~85–95 €",
    priceHintUs: "~$80–90",
    categoryType: "camera",
  },
  "polaroid-i2": {
    id: "polaroid-i2",
    name: "Polaroid I-2 (Enfoque LiDAR)",
    badge: "Gama profesional instantánea",
    queryEs: "Polaroid I-2 camara instantanea",
    queryUs: "Polaroid I-2 instant camera LiDAR",
    specs: "Lente cristal 3 elementos f/8 · LiDAR autofocus · Modo manual completo · Compatible i-Type/600/SX-70",
    priceHintEs: "~580–650 €",
    priceHintUs: "~$599–649",
    categoryType: "camera",
  },
  "kodak-mini-shot-3-retro": {
    id: "kodak-mini-shot-3-retro",
    name: "Kodak Mini Shot 3 Retro (4PASS)",
    badge: "Menor costo por foto",
    queryEs: "Kodak Mini Shot 3 Retro camara instantanea",
    queryUs: "Kodak Mini Shot 3 Retro 4PASS camera",
    specs: "Cámara + impresora Bluetooth · Sublimación 4PASS laminada 76×76 mm · Pantalla LCD · USB-C",
    priceHintEs: "~125–145 €",
    priceHintUs: "~$115–135",
    categoryType: "camera",
  },
  "kodak-printomatic": {
    id: "kodak-printomatic",
    name: "Kodak Printomatic (ZINK)",
    badge: "Compacta sin tinta",
    queryEs: "Kodak Printomatic camara instantanea",
    queryUs: "Kodak Printomatic instant camera ZINK",
    specs: "Papel ZINK 2×3\" adhesivo · Ranura microSD · Disparo continuo mientras imprime",
    priceHintEs: "~60–75 €",
    priceHintUs: "~$50–65",
    categoryType: "camera",
  },
  "instax-mini-link-3": {
    id: "instax-mini-link-3",
    name: "Fujifilm Instax Mini Link 3",
    badge: "Mejor impresora portátil",
    queryEs: "Fujifilm Instax Mini Link 3 impresora portatil",
    queryUs: "Fujifilm Instax Mini Link 3 smartphone printer",
    specs: "Imprime en película química Instax Mini (15 s) · App collage/AR · Bluetooth · USB-C",
    priceHintEs: "~125–135 €",
    priceHintUs: "~$99–119",
    categoryType: "printer",
  },
  "instax-wide-link": {
    id: "instax-wide-link",
    name: "Fujifilm Instax Link Wide",
    badge: "Impresora gran formato",
    queryEs: "Fujifilm Instax Link Wide impresora",
    queryUs: "Fujifilm Instax Link Wide smartphone printer",
    specs: "Película Instax Wide 108×86 mm · Modo Rich y Natural · QR con mensaje/ubicación · 100 impresiones/carga",
    priceHintEs: "~139–149 €",
    priceHintUs: "~$139–149",
    categoryType: "printer",
  },
  "canon-selphy-cp1500": {
    id: "canon-selphy-cp1500",
    name: "Canon SELPHY CP1500",
    badge: "Calidad laboratorio 10×15",
    queryEs: "Canon SELPHY CP1500 impresora fotografica",
    queryUs: "Canon SELPHY CP1500 compact photo printer",
    specs: "Sublimación térmica 100 años durabilidad · WiFi + USB-C + SD · Copias 10×15 cm y postal",
    priceHintEs: "~135–150 €",
    priceHintUs: "~$135–145",
    categoryType: "printer",
  },
  "canon-selphy-qx20": {
    id: "canon-selphy-qx20",
    name: "Canon SELPHY Square QX20",
    badge: "Portátil sublimación cuadrada",
    queryEs: "Canon SELPHY QX20 impresora fotografica portatil",
    queryUs: "Canon SELPHY QX20 compact photo printer",
    specs: "Sublimación D2T2 con capa protectora · Formato cuadrado 72×85 mm y tarjeta · WiFi + batería USB-C",
    priceHintEs: "~135–149 €",
    priceHintUs: "~$145–155",
    categoryType: "printer",
  },
  "canon-zoemini-2": {
    id: "canon-zoemini-2",
    name: "Canon Zoemini 2 (ZINK)",
    badge: "Ultraligera de bolsillo",
    queryEs: "Canon Zoemini 2 impresora portatil",
    queryUs: "Canon IVY 2 Mini Photo Printer ZINK",
    specs: "Papel ZINK 50×76 mm adhesivo · Solo 177 g · Carga rápida USB-C 50 min · Sin cartuchos de tinta",
    priceHintEs: "~105–125 €",
    priceHintUs: "~$95–110",
    categoryType: "printer",
  },
  "polaroid-hi-print-2": {
    id: "polaroid-hi-print-2",
    name: "Polaroid Hi-Print Gen 2",
    badge: "Colores vivos adhesivos",
    queryEs: "Polaroid Hi-Print Gen 2 impresora portatil",
    queryUs: "Polaroid Hi-Print Gen 2 pocket photo printer",
    specs: "Sublimación térmica 54×86 mm con reverso adhesivo · Mejor color que ZINK · Bluetooth USB-C",
    priceHintEs: "~95–110 €",
    priceHintUs: "~$95–105",
    categoryType: "printer",
  },
  "kodak-dock-plus": {
    id: "kodak-dock-plus",
    name: "Kodak Dock Plus 4PASS",
    badge: "Más barata por copia 10×15",
    queryEs: "Kodak Dock Plus 4PASS impresora fotografica",
    queryUs: "Kodak Dock Plus 4PASS instant photo printer",
    specs: "Imprime 10×15 cm laminadas · Base de carga para móvil + Bluetooth · Costo muy bajo en packs 80/120",
    priceHintEs: "~129–149 €",
    priceHintUs: "~$125–145",
    categoryType: "printer",
  },
  "kodak-mini-3-retro": {
    id: "kodak-mini-3-retro",
    name: "Kodak Mini 3 Retro (4PASS)",
    badge: "Mejor impresora cuadrada 4PASS",
    queryEs: "Kodak Mini 3 Retro impresora fotografica portatil 4PASS",
    queryUs: "Kodak Mini 3 Retro 4PASS portable photo printer",
    specs: "Impresora Bluetooth de sublimación 4PASS · Copias 76×76 mm laminadas resistentes al agua · Costo bajo por foto",
    priceHintEs: "~105–125 €",
    priceHintUs: "~$99–119",
    categoryType: "printer",
  },
  "xiaomi-pocket-photo-printer": {
    id: "xiaomi-pocket-photo-printer",
    name: "Xiaomi Mi Portable Photo Printer",
    badge: "Opción económica ZINK",
    queryEs: "Xiaomi Portable Photo Printer impresora bolsillo",
    queryUs: "Xiaomi Mi Portable Photo Printer ZINK",
    specs: "Papel ZINK 2×3\" adhesivo · Fotos AR con vídeo · Multiusuario Bluetooth · Muy compacta",
    priceHintEs: "~55–69 €",
    priceHintUs: "~$55–69",
    categoryType: "printer",
  },
  "instax-mini-film-40": {
    id: "instax-mini-film-40",
    name: "Pack Ahorro Fujifilm Instax Mini (40 fotos)",
    badge: "Mejor precio por foto",
    queryEs: "Fujifilm Instax Mini pelicula pack 40 fotos",
    queryUs: "Fujifilm Instax Mini instant film 40 pack",
    specs: "4 cartuchos de 10 fotos (54×86 mm) · ISO 800 · Compatible Mini 9, 11, 12, 40, 99, Evo y Mini Link",
    priceHintEs: "~32–38 €",
    priceHintUs: "~$32–36",
    categoryType: "film",
  },
  "instax-mini-film-20": {
    id: "instax-mini-film-20",
    name: "Pack Doble Fujifilm Instax Mini (20 fotos)",
    badge: "Recambio básico 20 copias",
    queryEs: "Fujifilm Instax Mini pelicula 20 fotos",
    queryUs: "Fujifilm Instax Mini twin pack 20 film",
    specs: "2 cartuchos × 10 fotos · Revelado en 90 segundos · Marco blanco clásico",
    priceHintEs: "~18–21 €",
    priceHintUs: "~$16–19",
    categoryType: "film",
  },
  "instax-square-film-20": {
    id: "instax-square-film-20",
    name: "Fujifilm Instax Square Pack 20 Fotos",
    badge: "Formato cuadrado 72×86 mm",
    queryEs: "Fujifilm Instax Square pelicula 20 fotos",
    queryUs: "Fujifilm Instax Square instant film 20 pack",
    specs: "2 cartuchos de 10 fotos cuadradas · Compatible SQ1, SQ6, SQ40, SQ10, SQ20 y Square Link",
    priceHintEs: "~20–24 €",
    priceHintUs: "~$19–23",
    categoryType: "film",
  },
  "instax-wide-film-20": {
    id: "instax-wide-film-20",
    name: "Fujifilm Instax Wide Pack 20 Fotos",
    badge: "Formato panorámico 108×86 mm",
    queryEs: "Fujifilm Instax Wide pelicula 20 fotos",
    queryUs: "Fujifilm Instax Wide instant film 20 pack",
    specs: "2 cartuchos × 10 fotos panorámicas · Compatible Wide 300, Wide 400 y Link Wide",
    priceHintEs: "~20–24 €",
    priceHintUs: "~$20–24",
    categoryType: "film",
  },
  "polaroid-film-itype-doble": {
    id: "polaroid-film-itype-doble",
    name: "Polaroid i-Type Color Pack Doble (16 fotos)",
    badge: "Sin batería · Ahorro i-Type",
    queryEs: "Polaroid i-Type pelicula color pack doble 16",
    queryUs: "Polaroid i-Type color instant film double pack 16",
    specs: "2 cartuchos de 8 fotos (88×107 mm) · Para Polaroid Now, Now+, OneStep 2/+, Lab e I-2",
    priceHintEs: "~30–35 €",
    priceHintUs: "~$29–34",
    categoryType: "film",
  },
  "polaroid-film-600-color": {
    id: "polaroid-film-600-color",
    name: "Polaroid 600 Color Film (con batería)",
    badge: "Para Polaroid vintage 600",
    queryEs: "Polaroid 600 pelicula color instantanea",
    queryUs: "Polaroid 600 color instant film",
    specs: "8 fotos con batería integrada · Compatible cámaras vintage serie 600 y también Now/I-2",
    priceHintEs: "~19–22 €",
    priceHintUs: "~$19–22",
    categoryType: "film",
  },
  "kodak-cartucho-4pass-60": {
    id: "kodak-cartucho-4pass-60",
    name: "Cartucho Kodak 4PASS Pack 60 Fotos",
    badge: "Sublimación laminada económica",
    queryEs: "Kodak 4PASS cartucho 60 hojas",
    queryUs: "Kodak 4PASS film cartridge 60 sheets",
    specs: "60 copias resistentes al agua y huellas · Compatible Mini Shot 2/3 Retro y Mini 2/3 Retro",
    priceHintEs: "~24–29 €",
    priceHintUs: "~$22–28",
    categoryType: "film",
  },
  "camara-infantil-termica": {
    id: "camara-infantil-termica",
    name: "Cámara Instantánea Infantil Térmica (Sin Tinta)",
    badge: "Regalo top niños 4–10 años",
    queryEs: "camara instantanea infantil impresion termica sin tinta",
    queryUs: "kids instant print camera thermal paper zero ink",
    specs: "Impresión térmica en blanco y negro (0,02 €/foto) · Rollos sin BPA incluidos · Vídeo 1080p + tarjeta 32 GB",
    priceHintEs: "~35–49 €",
    priceHintUs: "~$32–45",
    categoryType: "kids",
  },
  "kodak-funsaver-27": {
    id: "kodak-funsaver-27",
    name: "Kodak FunSaver 35mm Desechable (27 fotos)",
    badge: "Clásica bodas y fiestas",
    queryEs: "Kodak FunSaver camara desechable flash",
    queryUs: "Kodak FunSaver 35mm single use camera",
    specs: "27 exposiciones ISO 800 · Flash integrado 3 m · Ideal mesas de boda y festivales",
    priceHintEs: "~18–22 €",
    priceHintUs: "~$15–19",
    categoryType: "kids",
  },
  "fujifilm-quicksnap-27": {
    id: "fujifilm-quicksnap-27",
    name: "Fujifilm QuickSnap Flash 400 (27 fotos)",
    badge: "Color fiel Fujifilm 35mm",
    queryEs: "Fujifilm QuickSnap camara desechable 27 fotos",
    queryUs: "Fujifilm QuickSnap Flash 400 disposable camera",
    specs: "27 exposiciones ISO 400 · Flash continuo · Colores equilibrados en exteriores",
    priceHintEs: "~19–23 €",
    priceHintUs: "~$16–20",
    categoryType: "kids",
  },
  "album-instax-mini-128": {
    id: "album-instax-mini-128",
    name: "Álbum 128 Fotos Instax Mini (Libre de Ácido)",
    badge: "Protección UV y polvo",
    queryEs: "album fotos instax mini 128 bolsillos",
    queryUs: "instax mini photo album 128 pockets",
    specs: "Bolsillos exactos 54×86 mm · Cubierta piel sintética · Compatible Instax Mini y ZINK 2×3\"",
    priceHintEs: "~14–18 €",
    priceHintUs: "~$12–16",
    categoryType: "accessory",
  },
  "album-instax-square": {
    id: "album-instax-square",
    name: "Álbum 64 Fotos Instax Square / Polaroid",
    badge: "Formato cuadrado protegido",
    queryEs: "album fotos instax square polaroid",
    queryUs: "instax square polaroid photo album",
    specs: "Hojas libres de PVC · Ajuste exacto para copias cuadradas · Cierre elástico",
    priceHintEs: "~16–22 €",
    priceHintUs: "~$15–20",
    categoryType: "accessory",
  },
  "funda-instax-mini-12": {
    id: "funda-instax-mini-12",
    name: "Funda Protectora Instax Mini 12 con Correa",
    badge: "Ajuste a medida con tapa",
    queryEs: "funda protectora instax mini 12",
    queryUs: "instax mini 12 protective case strap",
    specs: "Tapa frontal extraíble para disparar sin sacarla · Interior suave antiarañazos",
    priceHintEs: "~14–19 €",
    priceHintUs: "~$12–17",
    categoryType: "accessory",
  },
  "funda-instax-mini-evo": {
    id: "funda-instax-mini-evo",
    name: "Funda Retro para Fujifilm Instax Mini Evo",
    badge: "Protección pantalla LCD",
    queryEs: "funda instax mini evo protectora",
    queryUs: "fujifilm instax mini evo case",
    specs: "Diseño clásico con acceso rápido a ranura de impresión y correa de hombro",
    priceHintEs: "~18–25 €",
    priceHintUs: "~$18–24",
    categoryType: "accessory",
  },
  "kit-pinzas-luces-led": {
    id: "kit-pinzas-luces-led",
    name: "Guirnalda Luces LED + 50 Pinzas para Fotos",
    badge: "Decoración mural favorita",
    queryEs: "guirnalda luces led pinzas colgar fotos polaroid",
    queryUs: "photo clip string lights polaroid wall decor",
    specs: "5 metros luz cálida USB/pilas · 50 pinzas transparentes o madera · Cero daño en paredes",
    priceHintEs: "~12–16 €",
    priceHintUs: "~$11–15",
    categoryType: "accessory",
  },
  "marco-digital-wifi-frameo": {
    id: "marco-digital-wifi-frameo",
    name: "Marco de Fotos Digital WiFi 10,1\" Frameo IPS",
    badge: "Mejor regalo familiar WiFi",
    queryEs: "marco fotos digital wifi frameo 10 pulgadas",
    queryUs: "Frameo 10.1 inch WiFi digital photo frame IPS",
    specs: "Pantalla táctil IPS 1280×800 · 32 GB internos · Envía fotos al instante desde el móvil sin cuotas",
    priceHintEs: "~69–89 €",
    priceHintUs: "~$59–79",
    categoryType: "accessory",
  },
};

export function detectUserAmazonRegion(): AmazonRegion {
  if (typeof window === "undefined") return "ES";
  try {
    const saved = window.localStorage.getItem("fb_amazon_region");
    if (saved === "ES" || saved === "US") return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (tz.startsWith("Europe/") || lang === "es-es" || lang === "ca" || lang === "eu" || lang === "gl") {
      return "ES";
    }
    if (tz.startsWith("America/")) return "US";
  } catch {
    // ignore
  }
  return "ES";
}

export function resolveProduct(rec: ProductRecommendation): CatalogProduct & { role?: string } {
  const base = AMAZON_CATALOG[rec.id];
  if (base) {
    return {
      ...base,
      asin: rec.asin || base.asin,
      name: rec.name || base.name,
      badge: rec.role || rec.badge || base.badge,
      specs: rec.specs || base.specs,
      role: rec.role,
    };
  }
  const fallbackName = rec.name || rec.id.replace(/-/g, " ");
  return {
    id: rec.id,
    asin: rec.asin,
    name: fallbackName,
    badge: rec.role || rec.badge || "Recomendado en Amazon",
    queryEs: rec.query || fallbackName,
    queryUs: rec.query || fallbackName,
    specs: rec.specs || "Ver disponibilidad, packs ahorro y opiniones verificadas en Amazon.",
    priceHintEs: rec.priceHint || "Ver oferta",
    priceHintUs: rec.priceHint || "Check price",
    categoryType: rec.categoryType || "camera",
    role: rec.role,
  };
}

export function buildAmazonSearchUrl(query: string, region: AmazonRegion): string {
  const domain = region === "ES" ? "amazon.es" : "amazon.com";
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  return `https://www.${domain}/s?k=${encodeURIComponent(query)}&tag=${tag}`;
}

export function buildAmazonProductUrl(rec: ProductRecommendation, region: AmazonRegion): string {
  const p = resolveProduct(rec);
  return buildAmazonSearchUrl(region === "ES" ? p.queryEs : p.queryUs, region);
}
