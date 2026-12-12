import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AMAZON_TAG_ES, AMAZON_TAG_US, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon | ${SITE_NAME}`,
  description: `Divulgación transparente sobre nuestra participación en el Programa de Afiliados de Amazon España y Amazon Estados Unidos.`,
  alternates: { canonical: `${SITE_URL}/aviso-de-afiliados/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <article className="wrap py-10 max-w-4xl">
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Aviso de Afiliados" }]} />
      <div className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-10 article-prose">
        <h1 className="text-3xl font-extrabold text-[#16181d] mb-5">Aviso de Afiliados de Amazon</h1>
        <p>
          <strong>{SITE_NAME}.com</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.location}, <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>), participa en el <strong>Programa de Afiliados de Amazon EU</strong> (identificador <code>{AMAZON_TAG_ES}</code> para Amazon.es) y en el <strong>Amazon Services LLC Associates Program</strong> (identificador <code>{AMAZON_TAG_US}</code> para Amazon.com).
        </p>
        <h2>¿Qué significa para ti?</h2>
        <ul>
          <li><strong>Cero sobrecoste:</strong> El precio que pagas en Amazon es exactamente el mismo que si accedieras directamente sin pasar por nuestro enlace.</li>
          <li><strong>Independencia editorial:</strong> Recomendamos cámaras instantáneas, impresoras portátiles y packs de películas basándonos en compatibilidad técnica real, costo por disparo y durabilidad.</li>
          <li><strong>Sostenibilidad del proyecto:</strong> Las comisiones obtenidas por compras elegibles financian el mantenimiento de nuestras guías gratuitas, calculadoras y pruebas técnicas.</li>
        </ul>
      </div>
    </article>
  );
}
