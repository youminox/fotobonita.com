import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de FotoBonita",
  description:
    "Conoce la titularidad oficial de FotoBonita.com: Carlos Eden Lingan Borja (Charlie Lingan), fundador y director editorial del portal especializado en cámaras Instax, Polaroid e impresoras portátiles.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de FotoBonita",
    description:
      "Información oficial del propietario y responsable editorial de FotoBonita.com: transparencia E-E-A-T, propósito técnico y contacto directo.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${PAGE_URL}#profilepage`,
  url: PAGE_URL,
  name: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular Oficial de FotoBonita.com",
  inLanguage: "es",
  isPartOf: {
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
  },
  mainEntity: {
    "@type": "Person",
    "@id": `${PAGE_URL}#person`,
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    jobTitle: "Fundador, Propietario y Director Editorial de FotoBonita.com",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    knowsAbout: [
      "Cámaras instantáneas Fujifilm Instax y Polaroid",
      "Impresoras fotográficas portátiles 4PASS y ZINK",
      "Películas fotográficas y costo real por disparo",
      "Desarrollo de proyectos editoriales digitales",
    ],
  },
};

const VENTURES = [
  {
    brand: "You Minox",
    focus: "Arquitectura de negocios digitales, comercio electrónico y medios de nicho especializados.",
  },
  {
    brand: "Venzzio",
    focus: "Desarrollo de marca comercial y propuestas de producto enfocadas en calidad tangible.",
  },
  {
    brand: "Proflimsa",
    focus: "Gestión operativa y soluciones profesionales de alcance corporativo y sostenido.",
  },
];

export default function CarlosEdenLinganBorjaPage() {
  return (
    <article className="wrap py-10 max-w-5xl">
      <JsonLd data={profileSchema} />
      <Breadcrumbs
        items={[
          { name: "Inicio", href: "/" },
          { name: "Carlos Eden Lingan Borja" },
        ]}
      />

      {/* Hero Editorial Banner (Layout Variant 2) */}
      <header className="rounded-3xl bg-[#16181d] text-[#faf7f2] p-7 sm:p-10 border border-[#2a2e38] shadow-lg">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <span className="inline-flex items-center rounded-full bg-[#e89b3c]/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#e89b3c]">
            Titularidad Oficial · E-E-A-T
          </span>
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#d6dce6]">
            fotobonita.com
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-white leading-tight">
          CARLOS EDEN LINGAN BORJA{" "}
          <span className="text-[#e89b3c]">(Charlie Lingan)</span>
        </h1>
        <p className="mt-4 max-w-3xl text-base sm:text-lg text-[#c7cfdc] leading-relaxed">
          Fundador, propietario legal y director editorial responsable de{" "}
          <strong className="text-white">FotoBonita.com</strong>, el espacio en español dedicado a
          analizar con rigor técnico cámaras instantáneas Instax y Polaroid, cartuchos de película e
          impresoras fotográficas portátiles.
        </p>
      </header>

      {/* Variant 2: Asymmetric Two-Column Editorial Split */}
      <div className="mt-8 grid gap-7 lg:grid-cols-12 items-start">
        {/* Main Editorial Narrative (7 cols) */}
        <div className="lg:col-span-7 space-y-7">
          <section className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-8 shadow-sm">
            <h2 className="text-2xl font-extrabold text-[#16181d]">
              Identidad editorial y propiedad oficial de FotoBonita.com
            </h2>
            <p className="mt-4 text-[#3a404c] leading-relaxed">
              De forma clara y verificable para lectores, anunciantes y plataformas tecnológicas,
              declaramos que el dominio <strong>fotobonita.com</strong> es propiedad de{" "}
              <strong>CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan</strong>, quien
              ejerce como fundador, titular legal y director editorial de todas las comparativas,
              calculadoras y manuales publicados en esta web.
            </p>
            <p className="mt-4 text-[#3a404c] leading-relaxed">
              Esta página de autoría y propiedad responde a los criterios de transparencia exigidos
              por <strong>Google AdSense</strong>, el{" "}
              <strong>Acuerdo Operativo de Amazon Afiliados</strong> (Amazon Associates Operating
              Agreement) y las directrices de calidad <strong>E-E-A-T de Google</strong>, dejando
              constancia de quién respalda cada ficha técnica, recomendación de compra y solución de
              averías publicada en el portal.
            </p>
          </section>

          <section className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-8 shadow-sm">
            <h2 className="text-2xl font-extrabold text-[#16181d]">
              Por qué nació FotoBonita para guiar compras de cámaras Instax, Polaroid e impresoras
              portátiles
            </h2>
            <p className="mt-4 text-[#3a404c] leading-relaxed">
              El universo de la fotografía instantánea suele generar compras frustradas por detalles
              que casi nadie explica en la caja: cartuchos incompatibles entre formatos Instax Mini,
              Square y Wide, diferencias reales entre película Polaroid i-Type y 600, costos ocultos
              por disparo en papel ZINK frente a sublimación térmica 4PASS, o fotos que salen
              completamente blancas por errores de exposición o pilas inadecuadas.
            </p>
            <p className="mt-4 text-[#3a404c] leading-relaxed">
              FotoBonita fue concebida para resolver esas dudas con criterios prácticos antes de
              invertir dinero en una cámara o un lote de películas. A través de comparativas honestas,
              diagnósticos de fallos reales y nuestra{" "}
              <Link
                href="/herramientas/calculadora-cartuchos-y-costo-foto/"
                className="font-semibold text-[#b83c25] underline decoration-[#d94e34]/40 underline-offset-4 hover:text-[#16181d]"
              >
                calculadora de cartuchos y costo por foto
              </Link>
              , ayudamos a aficionados, familias y organizadores de bodas o eventos a elegir equipos
              confiables, cuidar sus películas y ahorrar tanto tiempo como presupuesto.
            </p>
          </section>

          <section className="rounded-3xl border border-[#e4dacb] bg-[#f2ebe0]/75 p-7 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181d]">
              Dónde ampliar el perfil profesional del creador de FotoBonita
            </h2>
            <p className="mt-3 text-[#3a404c] leading-relaxed">
              Quienes deseen explorar otros proyectos editoriales, visión emprendedora y trayectoria
              en negocios digitales del fundador de FotoBonita pueden{" "}
              <a
                href="https://charlielingan.com"
                target="_blank"
                rel="noopener"
                className="font-bold text-[#b83c25] underline decoration-[#d94e34] underline-offset-4 hover:text-[#16181d]"
              >
                conocer más sobre Charlie Lingan
              </a>{" "}
              directamente en su portal oficial personal.
            </p>
          </section>
        </div>

        {/* Right Sticky Sidebar: Business Trajectory + Direct Contact (5 cols) */}
        <aside className="lg:col-span-5 space-y-7">
          <section className="polaroid-card p-6 sm:p-7">
            <span className="inline-block rounded-full bg-[#eaf5f0] px-3 py-1 text-xs font-extrabold text-[#1f7a5c]">
              Respaldo Empresarial
            </span>
            <h2 className="mt-3 text-xl font-extrabold text-[#16181d]">
              Trayectoria empresarial de Charlie Lingan detrás de FotoBonita
            </h2>
            <p className="mt-3 text-sm text-[#3a404c] leading-relaxed">
              Además de dirigir medios especializados como FotoBonita.com, Charlie Lingan es un
              emprendedor digital y constructor de marcas consolidadas con experiencia práctica en
              estrategia comercial, posicionamiento orgánico y operación de proyectos independientes.
            </p>
            <div className="mt-5 space-y-3">
              {VENTURES.map((item) => (
                <div
                  key={item.brand}
                  className="rounded-2xl border border-[#e4dacb] bg-[#faf7f2] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#16181d]">{item.brand}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#b83c25]">
                      Marca de referencia
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#646c7a] leading-relaxed">{item.focus}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-[#e4dacb] bg-white p-6 sm:p-7 shadow-sm">
            <span className="inline-block rounded-full bg-[#f2ebe0] px-3 py-1 text-xs font-extrabold text-[#b83c25]">
              Canal Oficial
            </span>
            <h2 className="mt-3 text-xl font-extrabold text-[#16181d]">
              Contacto directo con la dirección de FotoBonita para lectores y marcas
            </h2>
            <p className="mt-3 text-sm text-[#3a404c] leading-relaxed">
              Si detectaste una especificación técnica que conviene actualizar, quieres sugerir una
              comparativa de películas o cámaras, o deseas plantear una consulta comercial o de
              prensa relacionada con FotoBonita.com, escribe directamente al correo oficial del
              titular:
            </p>
            <div className="mt-5 rounded-2xl bg-[#faf7f2] border border-[#e4dacb] p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#646c7a]">
                Correo electrónico oficial
              </div>
              <a
                href="mailto:info@charlielingan.com"
                className="mt-1 inline-block text-base font-extrabold text-[#d94e34] underline decoration-[#d94e34]/40 underline-offset-4 hover:text-[#16181d]"
              >
                info@charlielingan.com
              </a>
              <div className="mt-2 text-xs text-[#646c7a]">
                Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.location}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
              <Link
                href="/sobre-nosotros/"
                className="rounded-full border border-[#e4dacb] bg-[#faf7f2] px-3.5 py-2 text-[#16181d] hover:border-[#d94e34] transition-colors"
              >
                Metodología editorial
              </Link>
              <Link
                href="/aviso-legal/"
                className="rounded-full border border-[#e4dacb] bg-[#faf7f2] px-3.5 py-2 text-[#16181d] hover:border-[#d94e34] transition-colors"
              >
                Aviso Legal
              </Link>
              <Link
                href="/aviso-de-afiliados/"
                className="rounded-full border border-[#e4dacb] bg-[#faf7f2] px-3.5 py-2 text-[#16181d] hover:border-[#d94e34] transition-colors"
              >
                Aviso de Afiliados
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </article>
  );
}
