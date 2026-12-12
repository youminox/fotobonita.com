import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal | ${SITE_NAME}`,
  description: `Información legal, titularidad y condiciones de uso del dominio ${LEGAL_OWNER.domain}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <article className="wrap py-10 max-w-4xl">
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Aviso Legal" }]} />
      <div className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-10 article-prose">
        <h1 className="text-3xl font-extrabold text-[#16181d] mb-5">Aviso Legal</h1>
        <p>
          En cumplimiento de los principios de transparencia e información al usuario, se comunica que el sitio web <strong>https://{LEGAL_OWNER.domain}/</strong> pertenece a:
        </p>
        <ul>
          <li><strong>Titular:</strong> {LEGAL_OWNER.name}</li>
          <li><strong>Domicilio:</strong> {LEGAL_OWNER.location}</li>
          <li><strong>Correo electrónico de contacto:</strong> <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a></li>
          <li><strong>Finalidad del sitio:</strong> Publicación de guías técnicas, comparativas independientes y divulgación sobre fotografía instantánea e impresión fotográfica portátil.</li>
        </ul>
        <h2>Propiedad Intelectual</h2>
        <p>
          Todos los textos, tablas comparativas, herramientas interactivas, diseños y fotografías editoriales originales publicados en {SITE_NAME}.com están protegidos por la normativa de propiedad intelectual. Las marcas comerciales citadas (Fujifilm Instax, Polaroid, Kodak, Canon, HP, Xiaomi, Lomography, Amazon) pertenecen a sus respectivos propietarios y se mencionan con fines estrictamente informativos y comparativos.
        </p>
        <h2>Exclusión de Responsabilidad</h2>
        <p>
          El titular revisa continuamente las especificaciones y compatibilidades publicadas, pero no garantiza la disponibilidad ni el precio final de los productos ofertados por tiendas de terceros enlazadas desde esta web.
        </p>
      </div>
    </article>
  );
}
