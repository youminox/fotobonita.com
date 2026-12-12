import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `¡Hola! ¿Hablamos? Contacto Editorial | ${SITE_NAME}`,
  description: `Ponte en contacto con el equipo de ${SITE_NAME} y su titular ${LEGAL_OWNER.name} para consultas técnicas, sugerencias o colaboraciones.`,
  alternates: { canonical: `${SITE_URL}/hola-hablamos/` },
};

export default function ContactoPage() {
  return (
    <article className="wrap py-10 max-w-4xl">
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Contacto" }]} />
      <div className="rounded-3xl border border-[#e4dacb] bg-white p-7 sm:p-10 article-prose">
        <span className="inline-block rounded-full bg-[#d94e34]/12 px-3 py-1 text-xs font-extrabold text-[#b83c25] mb-3">
          Contacto Directo
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16181d] mb-5">
          ¡Hola! ¿Hablamos?
        </h1>
        <p>
          Si tienes dudas sobre qué cámara instantánea o impresora portátil comprar, quieres reportar una actualización de compatibilidad de películas o deseas proponer una colaboración editorial, puedes escribirnos directamente.
        </p>
        <div className="my-6 rounded-2xl border border-[#e4dacb] bg-[#faf7f2] p-5 not-prose">
          <div className="text-sm font-extrabold text-[#16181d]">{LEGAL_OWNER.name}</div>
          <div className="text-xs text-[#646c7a] mt-0.5">{LEGAL_OWNER.location} · Titular de {SITE_NAME}.com</div>
          <p className="mt-3 text-sm text-[#3a404c]">
            Correo electrónico:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#d94e34] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
        </div>
        <p>
          También puedes utilizar nuestro <strong>Asesor Instantáneo</strong> (botón inferior derecho) para resolver al momento dudas de compatibilidad de cartuchos, luces LED o comparación entre modelos, o explorar nuestra{" "}
          <Link href="/herramientas/calculadora-cartuchos-y-costo-foto/">Calculadora de Cartuchos y Costo por Foto</Link>.
        </p>
      </div>
    </article>
  );
}
