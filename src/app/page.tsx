import type { Metadata } from "next";
import Link from "next/link";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import ArticleCard from "@/components/ArticleCard";
import { JsonLd } from "@/components/Breadcrumbs";
import InstantPhotoCalculator from "@/components/InstantPhotoCalculator";
import QuickSearch from "@/components/QuickSearch";
import {
  getActiveSearchCatalog,
  getCategories,
  getFeaturedVisualArticles,
  getPrimaryCategories,
  getPublishedArticles,
} from "@/lib/articles-server";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const HOME_TITLE = "FotoBonita: Cámaras Instax, Polaroid e Impresoras Móviles";
const HOME_DESCRIPTION =
  "Comparativas técnicas de cámaras Instax y Polaroid, impresoras portátiles, medidas de cartuchos en mm, costo real por foto y solución de fallos comunes.";
const HOME_OG_URL = `${SITE_URL}/api/og/?title=${encodeURIComponent(HOME_TITLE)}&cat=${encodeURIComponent(
  "Fotografía Instantánea"
)}&badge=${encodeURIComponent("Guía Especializada · España y Latam")}`;

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: HOME_OG_URL, width: 1200, height: 630, alt: HOME_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [HOME_OG_URL],
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué cámara instantánea conviene más para empezar: Fujifilm Instax Mini 12 o Polaroid Now?",
    a: "La Instax Mini 12 ofrece menor costo por foto (~0,85 €/foto), revelado en 90 segundos y exposición muy consistente en interiores. La Polaroid Now destaca por sus copias grandes clásicas (88 × 107 mm) con estética vintage, aunque cada disparo cuesta alrededor del doble (~2,00 €/foto).",
  },
  {
    q: "¿Conviene más una cámara instantánea híbrida o una impresora fotográfica portátil?",
    a: "Si ya haces tus fotos con el móvil y solo quieres imprimir tus favoritas sin desperdiciar cartuchos, una impresora portátil (Instax Mini Link 3, Canon SELPHY QX20 o Kodak Dock) es la opción más rentable. Si prefieres disparar con cámara dedicada y elegir qué imprimir en pantalla, la Instax Mini Evo o Kodak Mini Shot 3 Retro combinan ambos mundos.",
  },
  {
    q: "¿Cuántas fotos trae cada cartucho de Instax y de Polaroid?",
    a: "Todos los cartuchos Fujifilm Instax (Mini, Square y Wide) contienen 10 fotos por paquete. Los cartuchos Polaroid actuales (i-Type, 600, SX-70 y Polaroid Go) contienen 8 fotos por paquete.",
  },
  {
    q: "¿Qué formato de papel instantáneo es el más económico a largo plazo?",
    a: "En impresoras portátiles de sublimación, los recambios Kodak 4PASS y Canon SELPHY ofrecen el costo por foto más bajo (~0,35–0,45 €). Entre las cámaras químicas analógicas, los packs ahorro de 40 o 60 películas Instax Mini son la opción más económica.",
  },
];

const HOME_STAR_PRODUCTS = [
  { id: "canon-selphy-cp1500", role: "Calidad laboratorio 10×15" },
  { id: "kodak-mini-3-retro", role: "Mejor impresora cuadrada 4PASS" },
  { id: "instax-mini-12", role: "Cámara Instax más vendida" },
];

export default function HomePage() {
  const allCategories = getCategories();
  const primaryHubs = getPrimaryCategories();
  const catNames = Object.fromEntries(allCategories.map((c) => [c.slug, c.name]));
  const published = getPublishedArticles();
  const featuredVisual = getFeaturedVisualArticles(20);
  const searchCatalog = getActiveSearchCatalog(36);

  const countByCategory: Record<string, number> = {};
  for (const a of published) {
    countByCategory[a.category] = (countByCategory[a.category] || 0) + 1;
  }

  const popularGuides = published
    .filter((a) => a.type === "informational")
    .slice(0, 9);

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: "es",
    description: SITE_TAGLINE,
  };

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon.svg`,
  };

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Comparativas Destacadas de Fotografía Instantánea",
    itemListElement: featuredVisual.slice(0, 12).map((a, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: a.title,
      url: `${SITE_URL}${a.path}`,
    })),
  };

  const homeFaqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <JsonLd data={websiteLd} />
      <JsonLd data={orgLd} />
      <JsonLd data={itemListLd} />
      <JsonLd data={homeFaqLd} />

      {/* HERO EDITORIAL MODERNO-NOSTÁLGICO */}
      <section className="relative overflow-hidden border-b border-[#e4dacb] bg-gradient-to-b from-[#fffdf9] via-[#faf7f2] to-[#f3ebe0]">
        <div className="wrap py-12 sm:py-16 lg:py-20 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 fb-reveal">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e4dacb] bg-white px-3.5 py-1 text-xs font-extrabold text-[#b83c25] shadow-2xs">
              Fotografía Instantánea · Impresión Portátil · Compatibilidad Real
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#16181d] leading-[1.06]">
              Elige la cámara instantánea, impresora móvil o cartucho{" "}
              <span className="text-[#d94e34]">sin equivocarte ni gastar de más</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base sm:text-lg text-[#4b5563] leading-relaxed">
              Comparativas verificadas con medidas exactas en milímetros, costo real por copia impresa, compatibilidad de películas Instax, Polaroid, ZINK y 4PASS, y soluciones prácticas para cada fallo.
            </p>

            <div className="mt-6">
              <QuickSearch items={searchCatalog} />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#galeria-destacada" className="btn-primary text-sm">
                Ver Comparativas Destacadas
              </a>
              <a href="#calculadora" className="btn-dark text-sm">
                Calcular Cartuchos y Costo/Foto
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#e4dacb] bg-white p-6 shadow-md">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#1f7a5c]">
                Referencia rápida de formatos
              </div>
              <h2 className="mt-1 text-lg font-extrabold text-[#16181d]">
                Medidas exactas y costo real por foto
              </h2>
              <div className="mt-4 space-y-2.5 text-xs">
                {[
                  { name: "Instax Mini", mm: "54 × 86 mm", shots: "10 fotos", cost: "~0,85 € / $0.88" },
                  { name: "Instax Square", mm: "72 × 86 mm", shots: "10 fotos", cost: "~1,05 € / $1.08" },
                  { name: "Instax Wide", mm: "108 × 86 mm", shots: "10 fotos", cost: "~1,08 € / $1.12" },
                  { name: "Polaroid i-Type / 600", mm: "88 × 107 mm", shots: "8 fotos", cost: "~1,98 € / $2.05" },
                  { name: "Kodak 4PASS / ZINK", mm: "50×76 / 76×76 mm", shots: "10–60 hojas", cost: "~0,44 € / $0.45" },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between rounded-xl bg-[#faf7f2] px-3.5 py-2.5 border border-[#ebe3d6]"
                  >
                    <div>
                      <div className="font-extrabold text-[#16181d]">{row.name}</div>
                      <div className="text-[#646c7a]">
                        {row.mm} · {row.shots}
                      </div>
                    </div>
                    <span className="rounded-full bg-[#16181d] px-2.5 py-1 font-bold text-[#faf7f2]">
                      {row.cost}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-1.5">
                <Link
                  href="/curiosidades/cual-es-el-tamano-de-las-fotos-polaroid/"
                  className="inline-block text-xs font-extrabold text-[#1f7a5c] hover:underline"
                >
                  Ver tabla completa de medidas Polaroid e Instax en cm y mm →
                </Link>
                <Link
                  href="/peliculas-y-papel/"
                  className="inline-block text-xs font-extrabold text-[#d94e34] hover:underline"
                >
                  Explorar todas las guías de películas y compatibilidad →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALERÍA VISUAL OBLIGATORIA DE LOS 20 ARTÍCULOS TRANSACCIONALES CON FOTOGRAFÍA REAL (< 100 KB) */}
      <section id="galeria-destacada" className="wrap py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <span className="inline-block rounded-full bg-[#d94e34]/12 px-3 py-1 text-xs font-extrabold text-[#b83c25]">
              Selección Editorial con Fotografía Real
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#16181d]">
              Comparativas y Guías de Compra Destacadas
            </h2>
            <p className="mt-1 text-sm text-[#646c7a]">
              Análisis técnicos en profundidad de cámaras Instax, Polaroid, impresoras portátiles, packs ahorro de películas, cámaras infantiles y accesorios.
            </p>
          </div>
          <Link href="/camaras-instax/" className="text-sm font-extrabold text-[#d94e34] hover:underline">
            Ver catálogo completo →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredVisual.map((article) => (
            <ArticleCard
              key={article.path}
              article={article}
              categoryName={catNames[article.category] || article.category}
              showImage
            />
          ))}
        </div>
      </section>

      {/* SELECCIÓN ESTRELLA EN AMAZON (CREATORS API ES EN VIVO + TABLA COMPARATIVA) */}
      <section className="wrap py-2">
        <AmazonAffiliateBox
          variant="showcase"
          title="Impresoras Fotográficas y Cámaras Estrella en Amazon"
          subtitle="Comparativa rápida con fotos, disponibilidad y opciones actualizadas de nuestras 3 favoritas para imprimir desde el móvil o disparar al instante."
          products={HOME_STAR_PRODUCTS}
        />
      </section>

      {/* CALCULADORA INTERACTIVA DE CARTUCHOS Y COSTO POR FOTO */}
      <section className="wrap py-6">
        <InstantPhotoCalculator />
      </section>

      {/* 7 SILOS TEMÁTICOS */}
      <section className="wrap py-14">
        <div className="mb-7">
          <span className="inline-block rounded-full bg-[#eaf5f0] px-3 py-1 text-xs font-extrabold text-[#1f7a5c]">
            Arquitectura por Especialidad
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#16181d]">
            Explora FotoBonita por Categoría
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {primaryHubs.map((hub) => (
            <Link
              key={hub.slug}
              href={`/${hub.slug}/`}
              className="polaroid-card p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-[#16181d]">{hub.name}</h3>
                  <span className="rounded-full bg-[#f2ebe0] px-2.5 py-0.5 text-xs font-bold text-[#3a404c]">
                    {countByCategory[hub.slug] || 0} guías
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#646c7a] leading-relaxed">{hub.description}</p>
              </div>
              <span className="mt-4 text-xs font-extrabold text-[#d94e34]">
                Entrar al hub {hub.shortName} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* GUÍAS TÉCNICAS Y SOLUCIÓN DE FALLOS */}
      {popularGuides.length > 0 && (
        <section className="wrap py-10 border-t border-[#e4dacb]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#16181d]">
                Guías Técnicas, Compatibilidad y Solución de Fallos
              </h2>
              <p className="mt-1 text-sm text-[#646c7a]">
                Respuestas directas a las dudas más buscadas sobre cartuchos, luces LED parpadeantes, exposición y conservación.
              </p>
            </div>
            <Link href="/guias-y-soluciones/" className="text-sm font-extrabold text-[#1f7a5c] hover:underline">
              Ver todas las guías →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularGuides.map((a) => (
              <ArticleCard
                key={a.path}
                article={a}
                categoryName={catNames[a.category] || a.category}
                showImage={false}
              />
            ))}
          </div>
        </section>
      )}

      {/* PREGUNTAS FRECUENTES */}
      <section className="wrap py-12">
        <div className="rounded-3xl border border-[#e4dacb] bg-white p-6 sm:p-9">
          <h2 className="text-2xl font-extrabold text-[#16181d] mb-5">
            Preguntas Frecuentes sobre Cámaras Instantáneas e Impresoras Portátiles
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {HOME_FAQS.map((f, i) => (
              <details
                key={i}
                open={i < 2}
                className="rounded-2xl border border-[#ebe3d6] bg-[#faf7f2]/70 p-4"
              >
                <summary className="cursor-pointer font-bold text-sm sm:text-base text-[#16181d]">
                  {f.q}
                </summary>
                <p className="mt-2 text-sm text-[#4b5563] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
