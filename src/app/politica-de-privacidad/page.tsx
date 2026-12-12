import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad | ${SITE_NAME}`,
  description: `Política de privacidad y tratamiento de datos personales de ${SITE_NAME}.com, titularidad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <article className="wrap py-10 max-w-4xl">
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Política de Privacidad" }]} />
      <div className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-10 article-prose">
        <h1 className="text-3xl font-extrabold text-[#16181d] mb-5">Política de Privacidad</h1>
        <p>
          La presente Política de Privacidad describe cómo <strong>{LEGAL_OWNER.name}</strong> (domiciliado en {LEGAL_OWNER.location}, correo electrónico <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>) trata la información recopilada a través del sitio web <strong>https://{LEGAL_OWNER.domain}/</strong>.
        </p>
        <h2>Datos Recopilados</h2>
        <ul>
          <li><strong>Navegación y analítica técnica:</strong> registros anónimos de acceso, tipo de navegador y preferencias locales guardadas en el dispositivo (como tu tienda Amazon seleccionada: España o USA).</li>
          <li><strong>Asistente de chat en línea:</strong> los mensajes que envías voluntariamente al chat se almacenan con un identificador anónimo de visitante para responder tu consulta y mejorar las recomendaciones editoriales. No introduzcas datos bancarios ni información sensible en el chat.</li>
          <li><strong>Publicidad (Google AdSense):</strong> Google y sus socios pueden emplear cookies o identificadores para mostrar anuncios relevantes y medir su rendimiento conforme a las políticas de Google.</li>
        </ul>
        <h2>Derechos del Usuario</h2>
        <p>
          Puedes solicitar el acceso, rectificación o eliminación de cualquier dato enviado por correo escribiendo a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>.
        </p>
      </div>
    </article>
  );
}
