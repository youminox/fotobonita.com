"use client";

import Link from "next/link";
import { useState } from "react";
import { OPEN_CHAT_EVENT, PRIMARY_HUBS, SITE_NAME } from "@/lib/site";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const openChat = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT));
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4dacb] bg-[#faf7f2]/95 backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16181d] text-[#faf7f2] shadow-sm transition-transform group-hover:rotate-[-4deg]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <circle cx="12" cy="12" r="3.5" stroke="#e89b3c" />
              <circle cx="17.5" cy="8.5" r="1" fill="#d94e34" stroke="none" />
            </svg>
          </span>
          <span className="font-[family-name:var(--display)] text-lg font-extrabold tracking-tight text-[#16181d]">
            {SITE_NAME}
            <span className="text-[#d94e34]">.com</span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1">
          {PRIMARY_HUBS.map((h) => (
            <Link
              key={h.slug}
              href={`/${h.slug}/`}
              className="rounded-full px-3 py-1.5 text-sm font-semibold text-[#3a404c] hover:bg-[#f2ebe0] hover:text-[#16181d] transition-colors"
            >
              {h.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/herramientas/calculadora-cartuchos-y-costo-foto/"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#e4dacb] bg-white px-3.5 py-1.5 text-xs font-bold text-[#16181d] hover:border-[#d94e34] transition-colors"
          >
            Calculadora
          </Link>
          <button
            type="button"
            onClick={openChat}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#16181d] px-3.5 py-1.5 text-xs font-bold text-[#faf7f2] hover:bg-[#d94e34] transition-colors cursor-pointer"
          >
            Asesor IA
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            className="lg:hidden rounded-lg border border-[#e4dacb] bg-white p-2 text-[#16181d]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              {menuOpen ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-[#e4dacb] bg-white px-4 py-3">
          <div className="grid grid-cols-2 gap-2">
            {PRIMARY_HUBS.map((h) => (
              <Link
                key={h.slug}
                href={`/${h.slug}/`}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl bg-[#faf7f2] px-3 py-2 text-sm font-semibold text-[#16181d]"
              >
                {h.label}
              </Link>
            ))}
            <Link
              href="/herramientas/calculadora-cartuchos-y-costo-foto/"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-[#f2ebe0] px-3 py-2 text-sm font-bold text-[#d94e34] col-span-2 text-center"
            >
              Calculadora de Cartuchos y Costo por Foto
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
