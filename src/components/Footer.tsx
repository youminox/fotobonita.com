import Link from "next/link";
import { LEGAL_OWNER, PRIMARY_HUBS, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e4dacb] bg-[#16181d] text-[#d6dce6]">
      <div className="wrap py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-extrabold text-white">
            <span>{SITE_NAME}</span>
            <span className="text-[#e89b3c]">.com</span>
          </Link>
          <p className="mt-3 max-w-md text-sm text-[#9ca6b5] leading-relaxed">
            {SITE_TAGLINE}
          </p>
          <p className="mt-4 text-xs text-[#8b95a5] leading-relaxed">
            Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline decoration-[#e89b3c] underline-offset-4 hover:text-[#e89b3c] transition-colors"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            . ({LEGAL_OWNER.location}) · Contacto:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline hover:text-white">
              {LEGAL_OWNER.email}
            </a>
          </p>
          <p className="mt-2 text-xs text-[#7c8594]">
            En calidad de Afiliado de Amazon, FotoBonita obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables sin coste extra para ti.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#e89b3c]">Silos de Guías</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {PRIMARY_HUBS.map((h) => (
              <li key={h.slug}>
                <Link href={`/${h.slug}/`} className="hover:text-white transition-colors">
                  {h.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/herramientas/calculadora-cartuchos-y-costo-foto/" className="text-[#e89b3c] hover:text-white font-semibold">
                Calculadora de Cartuchos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#e89b3c]">Transparencia y Legal</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/sobre-nosotros/" className="hover:text-white">Sobre Nosotros y Metodología</Link></li>
            <li><Link href="/hola-hablamos/" className="hover:text-white">Contacto</Link></li>
            <li><Link href="/aviso-de-afiliados/" className="hover:text-white">Aviso de Afiliados Amazon</Link></li>
            <li><Link href="/aviso-legal/" className="hover:text-white">Aviso Legal</Link></li>
            <li><Link href="/politica-de-privacidad/" className="hover:text-white">Política de Privacidad</Link></li>
            <li><Link href="/politica-de-cookies/" className="hover:text-white">Política de Cookies</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="hover:text-white">Términos y Condiciones</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-[#8b95a5]">
        © {new Date().getFullYear()} {SITE_NAME}.com — Todos los derechos reservados.
      </div>
    </footer>
  );
}
