"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { SearchCardItem } from "@/lib/articles-server";

export default function QuickSearch({ items }: { items: SearchCardItem[] }) {
  const [q, setQ] = useState("");
  const [catalog, setCatalog] = useState<SearchCardItem[]>(items);
  const loadedFullRef = useRef(false);

  const ensureFullCatalog = () => {
    if (loadedFullRef.current) return;
    loadedFullRef.current = true;
    fetch("/api/search-index/")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCatalog(data as SearchCardItem[]);
        }
      })
      .catch(() => {
        loadedFullRef.current = false;
      });
  };

  const results = useMemo(() => {
    const clean = q
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (clean.length < 2) return [];
    const words = clean.split(/\s+/).filter(Boolean);
    return catalog
      .filter((it) => {
        const hay = `${it.title} ${it.excerpt} ${it.category}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 8);
  }, [q, catalog]);

  return (
    <div className="relative max-w-2xl">
      <div className="flex items-center rounded-2xl border border-[#dcd0be] bg-white px-4 py-2.5 shadow-sm focus-within:border-[#d94e34] focus-within:ring-2 focus-within:ring-[#d94e34]/20">
        <svg className="h-5 w-5 text-[#646c7a] shrink-0 mr-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={q}
          onFocus={ensureFullCatalog}
          onChange={(e) => {
            ensureFullCatalog();
            setQ(e.target.value);
          }}
          placeholder="Busca: Instax Mini 12, medidas Polaroid, cartucho i-Type, impresora Selphy…"
          aria-label="Buscar guías en FotoBonita"
          className="w-full bg-transparent text-sm text-[#16181d] placeholder:text-[#868e9c] focus:outline-none"
        />
      </div>

      {results.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl border border-[#e4dacb] bg-white p-2 shadow-xl">
          {results.map((r) => (
            <Link
              key={r.path}
              href={r.path}
              className="block rounded-xl px-3.5 py-2.5 hover:bg-[#faf7f2] transition-colors"
            >
              <div className="text-sm font-bold text-[#16181d]">{r.title}</div>
              <div className="text-xs text-[#646c7a] line-clamp-1">{r.excerpt}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
