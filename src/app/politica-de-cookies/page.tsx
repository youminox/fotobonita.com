import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Cookies | ${SITE_NAME}`,
  description: `Información sobre las cookies técnicas, de personalización y publicitarias utilizadas en ${SITE_NAME}.com.`,
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <article className="wrap py-10 max-w-4xl">
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Política de Cookies" }]} />
      <div className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-10 article-prose">
        <h1 className="text-3xl font-extrabold text-[#16181d] mb-5">Política de Cookies</h1>
        <p>
          El sitio web <strong>https://{LEGAL_OWNER.domain}/</strong>, titularidad de <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.location}, <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>), utiliza cookies propias y de terceros para garantizar el funcionamiento técnico, recordar tus preferencias de tienda (Amazon.es / Amazon.com) y mostrar publicidad a través de Google AdSense.
        </p>
        <h2>Tipos de Cookies Utilizadas</h2>
        <ul>
          <li><strong>Técnicas y de preferencias:</strong> almacenan el historial local del asistente virtual y tu región preferida de Amazon.</li>
          <li><strong>Publicitarias (Google AdSense):</strong> gestionadas por Google LLC para la medición, limitación de frecuencia y personalización de anuncios según tu configuración de consentimiento.</li>
          <li><strong>Afiliación (Amazon):</strong> al hacer clic en un enlace hacia Amazon.es o Amazon.com, Amazon aplica sus propias cookies para atribuir la referencia de compra durante la ventana de sesión correspondiente.</li>
        </ul>
        <h2>Gestión y Desactivación</h2>
        <p>
          Puedes bloquear o eliminar las cookies en cualquier momento desde la configuración de tu navegador (Chrome, Safari, Firefox o Edge) o gestionar tus preferencias de anuncios de Google en <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">adssettings.google.com</a>.
        </p>
      </div>
    </article>
  );
}
