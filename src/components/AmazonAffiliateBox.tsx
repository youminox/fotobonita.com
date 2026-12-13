"use client";

import { useEffect, useState } from "react";
import {
  type AmazonRegion,
  type ProductRecommendation,
  buildAmazonProductUrl,
  detectUserAmazonRegion,
  resolveProduct,
} from "@/lib/amazon";

interface AmazonAffiliateBoxProps {
  variant?: "inline" | "showcase";
  title?: string;
  subtitle?: string;
  products: ProductRecommendation[];
}

export default function AmazonAffiliateBox({
  variant = "showcase",
  title = "Opciones recomendadas en Amazon",
  subtitle = "Selección verificada según compatibilidad de película, formato y relación calidad-precio.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const next = (ev as CustomEvent<AmazonRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener("fb-region-change", onRegion);
    return () => window.removeEventListener("fb-region-change", onRegion);
  }, []);

  const switchRegion = (next: AmazonRegion) => {
    setRegion(next);
    try {
      window.localStorage.setItem("fb_amazon_region", next);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent<AmazonRegion>("fb-region-change", { detail: next }));
  };

  if (!products || products.length === 0) return null;
  const resolved = products.slice(0, variant === "inline" ? 1 : 6).map((p) => ({
    raw: p,
    item: resolveProduct(p),
    url: buildAmazonProductUrl(p, region),
  }));

  const storeLabel = region === "ES" ? "Amazon.es" : "Amazon.com";

  const regionSwitcher = (
    <div className="inline-flex items-center gap-1 rounded-full border border-[#e4dacb] bg-white px-2 py-0.5 text-[11px] font-bold text-[#4b5563]">
      <span className="px-1">Tienda:</span>
      <button
        type="button"
        onClick={() => switchRegion("ES")}
        className={`rounded-full px-2 py-0.5 transition-colors cursor-pointer ${
          region === "ES" ? "bg-[#16181d] text-white" : "hover:bg-[#f2ebe0]"
        }`}
      >
        España
      </button>
      <button
        type="button"
        onClick={() => switchRegion("US")}
        className={`rounded-full px-2 py-0.5 transition-colors cursor-pointer ${
          region === "US" ? "bg-[#16181d] text-white" : "hover:bg-[#f2ebe0]"
        }`}
      >
        USA / Latam
      </button>
    </div>
  );

  if (variant === "inline") {
    const first = resolved[0];
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-8 rounded-2xl border-2 border-[#e89b3c]/70 bg-gradient-to-br from-[#fffdf9] via-[#faf4e8] to-[#f4e9d8] p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center rounded-full bg-[#d94e34]/12 px-3 py-1 text-xs font-extrabold text-[#b83c25]">
            {first.item.badge}
          </span>
          {regionSwitcher}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#16181d]">{first.item.name}</h3>
            <p className="mt-1 text-sm text-[#4b5563]">{first.item.specs}</p>
            <p className="mt-1.5 text-xs font-bold text-[#1f7a5c]">
              Referencia orientativa: {region === "ES" ? first.item.priceHintEs : first.item.priceHintUs}
            </p>
          </div>
          <a
            href={first.url}
            target="_blank"
            rel="nofollow sponsored noopener"
            className="btn-primary shrink-0 text-sm"
          >
            Ver precio en {storeLabel} ↗
          </a>
        </div>
      </aside>
    );
  }

  return (
    <section
      aria-label={title}
      className="my-10 rounded-2xl border border-[#e4dacb] bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#f0e8dc]">
        <div>
          <h2 className="text-xl font-extrabold text-[#16181d] !mt-0 !mb-1">{title}</h2>
          <p className="text-sm text-[#646c7a] !mb-0">{subtitle}</p>
        </div>
        {regionSwitcher}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resolved.map(({ item, url }, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className="flex flex-col justify-between rounded-xl border border-[#e9e1d5] bg-[#faf7f2]/70 p-4 hover:border-[#d94e34]/50 transition-colors"
          >
            <div>
              <span className="inline-block rounded-full bg-[#16181d] px-2.5 py-0.5 text-[11px] font-bold text-[#faf7f2]">
                {item.badge}
              </span>
              <h3 className="mt-2.5 text-base font-extrabold text-[#16181d] leading-snug">
                {item.name}
              </h3>
              <p className="mt-1.5 text-xs text-[#4b5563] leading-relaxed">{item.specs}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#e9e1d5] flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#1f7a5c]">
                {region === "ES" ? item.priceHintEs : item.priceHintUs}
              </span>
              <a
                href={url}
                target="_blank"
                rel="nofollow sponsored noopener"
                className="inline-flex items-center gap-1 rounded-full bg-[#d94e34] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#b83c25] transition-colors"
              >
                Ver en {storeLabel} ↗
              </a>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-[#7c8594]">
        {region === "US"
          ? "Tienda seleccionada: Amazon.com (envío a EE. UU., México y Latinoamérica) · Enlaces de afiliado. Los precios pueden variar según el vendedor."
          : "Tienda seleccionada: Amazon.es (España y Europa) · Enlaces de afiliado. Los precios y disponibilidad pueden variar según el vendedor."}
      </p>
    </section>
  );
}
