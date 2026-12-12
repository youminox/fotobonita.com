import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AUTHOR_TEAM, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial | ${SITE_NAME}`,
  description:
    "Conoce al equipo de FotoBonita, nuestra metodología de evaluación de cámaras instantáneas, impresoras portátiles, fidelidad de color y costo real por foto.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <article className="wrap py-10 max-w-4xl">
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Sobre Nosotros" }]} />
      <div className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-10 article-prose">
        <span className="inline-block rounded-full bg-[#eaf5f0] px-3 py-1 text-xs font-extrabold text-[#1f7a5c] mb-3">
          Transparencia E-E-A-T
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16181d] mb-5">
          Sobre {SITE_NAME} y Nuestra Metodología de Pruebas
        </h1>
        <p>
          <strong>{SITE_NAME}.com</strong> es un medio editorial independiente en español dedicado en exclusiva a la fotografía instantánea analógica e híbrida (Fujifilm Instax, Polaroid, Kodak, Lomography), impresoras fotográficas portátiles para smartphone (sublimación térmica 4PASS/D2T2, química instantánea y ZINK) y conservación de recuerdos impresos.
        </p>
        <h2>Metodología de Análisis Técnico</h2>
        <ul>
          <li><strong>Costo real por disparo:</strong> Calculamos el precio unitario por foto comparando cartuchos individuales frente a packs ahorro de 20, 40 y 60 exposiciones en Amazon España y Estados Unidos.</li>
          <li><strong>Fidelidad de color y tecnología de impresión:</strong> Contrastamos película química integral (Instax ISO 800, Polaroid i-Type/600 ISO 640), sublimación térmica laminada (Canon SELPHY, Kodak 4PASS, Polaroid Hi-Print) y papel térmico ZINK sin tinta.</li>
          <li><strong>Ergonomía, óptica y autonomía:</strong> Verificamos distancia mínima de enfoque macro/selfie, corrección de paralaje, velocidad de reciclaje de flash y tipo de alimentación (pilas AA alcalinas frente a USB-C recargable).</li>
          <li><strong>Diagnóstico práctico:</strong> Documentamos causas reales de fotos blancas/negras/borrosas, códigos LED parpadeantes, limpieza de rodillos y protección de películas en aeropuertos.</li>
        </ul>
        <h2>Titularidad Editorial y Contacto</h2>
        <p>
          Este sitio web pertenece a <strong>{LEGAL_OWNER.name}</strong>, domiciliado en <strong>{LEGAL_OWNER.location}</strong>. Para consultas editoriales, correcciones técnicas o colaboraciones puedes escribir a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a> o visitar nuestra página de{" "}
          <Link href="/hola-hablamos/">contacto</Link>.
        </p>
        <p>
          <strong>{AUTHOR_TEAM.name}</strong> mantiene independencia editorial absoluta: nuestras guías se financian mediante Google AdSense y el Programa de Afiliados de Amazon sin coste adicional para el lector. Consulta nuestro{" "}
          <Link href="/aviso-de-afiliados/">Aviso de Afiliados</Link>.
        </p>
      </div>
    </article>
  );
}
