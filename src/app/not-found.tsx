import Link from "next/link";
import { PRIMARY_HUBS } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="wrap py-20 text-center max-w-2xl">
      <span className="inline-block rounded-full bg-[#d94e34]/12 px-3 py-1 text-xs font-extrabold text-[#b83c25]">
        Error 404
      </span>
      <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#16181d]">
        No encontramos esta página
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#4b5563]">
        Puede que el enlace sea antiguo o haya cambiado de ubicación. Explora nuestros hubs principales de fotografía instantánea e impresoras portátiles.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">
        <Link href="/" className="btn-primary text-sm">
          Ir a la Portada
        </Link>
        {PRIMARY_HUBS.slice(0, 4).map((h) => (
          <Link
            key={h.slug}
            href={`/${h.slug}/`}
            className="rounded-full border border-[#e4dacb] bg-white px-4 py-2 text-xs font-bold text-[#16181d] hover:border-[#d94e34]"
          >
            {h.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
