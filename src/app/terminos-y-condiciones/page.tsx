import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones de Uso | ${SITE_NAME}`,
  description: `Términos y condiciones de acceso y uso de los contenidos y herramientas de ${SITE_NAME}.com.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <article className="wrap py-10 max-w-4xl">
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Términos y Condiciones" }]} />
      <div className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-10 article-prose">
        <h1 className="text-3xl font-extrabold text-[#16181d] mb-5">Términos y Condiciones</h1>
        <p>
          El acceso y uso de <strong>https://{LEGAL_OWNER.domain}/</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.location}, <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>), implica la aceptación de estos términos.
        </p>
        <h2>Uso del Contenido y Calculadoras</h2>
        <p>
          Las guías, tablas de compatibilidad y la Calculadora de Cartuchos y Costo por Foto se ofrecen con fines exclusivamente informativos. Los precios estimados por foto son referencias medias de mercado y pueden variar en función de promociones, divisas o existencias del vendedor.
        </p>
        <h2>Enlaces a Terceros</h2>
        <p>
          {SITE_NAME}.com enlaza a plataformas externas como Amazon.es y Amazon.com. Toda compra, garantía, devolución o facturación se formaliza exclusivamente entre el usuario y el comercio de destino.
        </p>
      </div>
    </article>
  );
}
