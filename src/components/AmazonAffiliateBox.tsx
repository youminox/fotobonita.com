"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type AmazonRegion,
  type ProductRecommendation,
  buildAmazonProductUrl,
  detectUserAmazonRegion,
  resolveProduct,
} from "@/lib/amazon";
import {
  type AmazonLiveItem,
  type AmazonVariation,
  fetchAmazonBundle,
  fetchAmazonVariations,
  normalizeAsin,
} from "@/lib/amazon-creators-client";
import { AMAZON_TAG_ES } from "@/lib/site";

interface AmazonAffiliateBoxProps {
  variant?: "inline" | "showcase" | "verdict" | "vs";
  title?: string;
  subtitle?: string;
  products: ProductRecommendation[];
}

interface VariationState {
  dimensions: string[];
  variations: AmazonVariation[];
}

function formatFetchedAt(iso: string | null | undefined): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}

function CategoryFallbackIcon({ type }: { type: string }) {
  if (type === "printer") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="h-10 w-10 text-[#9ca3af]"
        aria-hidden="true"
      >
        <path d="M6 9V4h12v5" />
        <rect x="4" y="9" width="16" height="8" rx="2" />
        <path d="M7 14h10v6H7z" />
      </svg>
    );
  }
  if (type === "film") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="h-10 w-10 text-[#9ca3af]"
        aria-hidden="true"
      >
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <rect x="7" y="6" width="10" height="9" rx="1" />
        <path d="M7 18h10" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className="h-10 w-10 text-[#9ca3af]"
      aria-hidden="true"
    >
      <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

export default function AmazonAffiliateBox({
  variant = "showcase",
  title = "Opciones recomendadas en Amazon",
  subtitle = "Selección verificada según compatibilidad de película, formato y relación calidad-precio.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [liveItems, setLiveItems] = useState<Record<string, AmazonLiveItem>>({});
  const [liveSearches, setLiveSearches] = useState<Record<string, AmazonLiveItem[]>>({});
  const [liveReady, setLiveReady] = useState(false);
  const [variationsByAsin, setVariationsByAsin] = useState<Record<string, VariationState>>({});
  const [selectedVariationByKey, setSelectedVariationByKey] = useState<Record<string, string>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const next = (ev as CustomEvent<AmazonRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener("fb-region-change", onRegion);
    return () => window.removeEventListener("fb-region-change", onRegion);
  }, []);

  const maxCount = variant === "inline" ? 1 : 6;

  const resolved = useMemo(() => {
    if (!products || products.length === 0) return [];
    return products.slice(0, maxCount).map((p, idx) => {
      const item = resolveProduct(p);
      return {
        key: `${item.id}-${idx}`,
        raw: p,
        item,
        asin: normalizeAsin(p.asin || item.asin),
        fallbackUrl: buildAmazonProductUrl(p, region),
      };
    });
  }, [products, maxCount, region]);

  // Carga bundle deduplicado para ES (GetItems + SearchItems + GetVariations inicial)
  useEffect(() => {
    if (region !== "ES" || resolved.length === 0) {
      setLiveReady(false);
      return;
    }

    let cancelled = false;
    const asins = resolved
      .map((r) => r.asin)
      .filter((a): a is string => Boolean(a));
    const searchQueries = Array.from(
      new Set(resolved.map((r) => r.item.queryEs).filter(Boolean))
    ).slice(0, 6);
    const firstExplicitAsin = asins[0] || undefined;

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: firstExplicitAsin,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then((bundle) => {
      if (cancelled) return;
      setLiveItems(bundle.items || {});
      setLiveSearches(bundle.searches || {});
      setLiveReady(Boolean(bundle.live));

      if (firstExplicitAsin && bundle.variations && bundle.variations.length > 1) {
        setVariationsByAsin((prev) => ({
          ...prev,
          [firstExplicitAsin]: {
            dimensions: bundle.dimensions || [],
            variations: bundle.variations,
          },
        }));
      }

      // Obtiene variaciones para los productos resueltos con ASIN (packs de papel, colores, etc.)
      const candidateAsins: string[] = [];
      for (const r of resolved) {
        const hit =
          (r.asin && bundle.items?.[r.asin]) ||
          bundle.searches?.[r.item.queryEs]?.[0] ||
          null;
        if (hit?.asin && hit.asin !== firstExplicitAsin && !candidateAsins.includes(hit.asin)) {
          candidateAsins.push(hit.asin);
        }
      }

      const toFetch = candidateAsins.slice(0, 3);
      if (toFetch.length > 0) {
        Promise.all(
          toFetch.map(async (asin) => {
            const vRes = await fetchAmazonVariations(asin, "ES");
            return { asin, vRes };
          })
        ).then((results) => {
          if (cancelled) return;
          setVariationsByAsin((prev) => {
            const next = { ...prev };
            for (const { asin, vRes } of results) {
              if (vRes.variations.length > 1) {
                next[asin] = vRes;
              }
            }
            return next;
          });
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, resolved]);

  const switchRegion = (next: AmazonRegion) => {
    setRegion(next);
    try {
      window.localStorage.setItem("fb_amazon_region_v2", next);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent<AmazonRegion>("fb-region-change", { detail: next }));
  };

  if (resolved.length === 0) return null;

  const storeLabel = region === "ES" ? "Amazon.es" : "Amazon.com";
  const showViewToggle =
    resolved.length > 1 ||
    variant === "showcase" ||
    variant === "verdict" ||
    variant === "vs";

  const enriched = resolved.map((entry) => {
    const searchCandidates =
      region === "ES" ? liveSearches[entry.item.queryEs] || [] : [];
    const baseLive: AmazonLiveItem | null =
      region === "ES"
        ? (entry.asin && liveItems[entry.asin]) || searchCandidates[0] || null
        : null;

    const varGroup = baseLive?.asin ? variationsByAsin[baseLive.asin] : undefined;
    const variations = varGroup && varGroup.variations.length > 1 ? varGroup.variations : [];
    const selectedVarAsin = selectedVariationByKey[entry.key];
    const activeVariation =
      variations.find((v) => v.asin === selectedVarAsin) || null;

    const activeImageUrl =
      region === "ES"
        ? activeVariation?.image_url ||
          baseLive?.image_large_url ||
          baseLive?.image_medium_url ||
          null
        : null;

    const activePriceDisplay =
      region === "ES" && liveReady
        ? activeVariation?.price_display || baseLive?.price_display || null
        : null;

    const activeListPriceDisplay =
      region === "ES" && liveReady
        ? activeVariation?.list_price_display || baseLive?.list_price_display || null
        : null;

    const activeSavingsPct =
      region === "ES" && liveReady
        ? activeVariation?.savings_percentage ?? baseLive?.savings_percentage ?? null
        : null;

    const activeIsOutOfStock =
      region === "ES" && liveReady
        ? activeVariation
          ? activeVariation.is_out_of_stock === true
          : baseLive?.is_out_of_stock === true
        : false;

    const activeInStock =
      region === "ES" && liveReady && !activeIsOutOfStock
        ? activeVariation
          ? activeVariation.in_stock === true
          : baseLive?.in_stock === true
        : false;

    const activeUrl =
      region === "ES"
        ? activeVariation?.detail_page_url ||
          baseLive?.detail_page_url ||
          entry.fallbackUrl
        : entry.fallbackUrl;

    // Alternativas en stock vía SearchItems si el ítem principal está sin stock
    const inStockAlternatives =
      activeIsOutOfStock && region === "ES"
        ? searchCandidates
            .filter(
              (cand) =>
                cand.asin !== (activeVariation?.asin || baseLive?.asin) &&
                cand.in_stock &&
                !cand.is_out_of_stock &&
                Boolean(cand.detail_page_url)
            )
            .slice(0, 2)
        : [];

    return {
      ...entry,
      baseLive,
      variations,
      variationDimensions: varGroup?.dimensions || [],
      activeVariation,
      activeImageUrl,
      activePriceDisplay,
      activeListPriceDisplay,
      activeSavingsPct,
      activeInStock,
      activeIsOutOfStock,
      activeUrl,
      inStockAlternatives,
    };
  });

  const latestFetchedAt =
    region === "ES" && liveReady
      ? enriched.reduce<string | null>((latest, e) => {
          const ts = e.baseLive?.fetched_at;
          if (!ts) return latest;
          if (!latest || ts > latest) return ts;
          return latest;
        }, null)
      : null;

  const hasAnyLivePrice =
    region === "ES" && liveReady && enriched.some((e) => Boolean(e.activePriceDisplay));
  const formattedFetchedAt = formatFetchedAt(latestFetchedAt);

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

  const viewToggle = showViewToggle ? (
    <div
      className="inline-flex items-center rounded-full border border-[#e4dacb] bg-[#faf7f2] p-0.5 text-[11px] font-bold text-[#4b5563]"
      role="group"
      aria-label="Cambiar vista de productos"
    >
      <button
        type="button"
        onClick={() => setViewMode("cards")}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          viewMode === "cards" ? "bg-[#16181d] text-white" : "hover:bg-[#f0e8dc]"
        }`}
      >
        Tarjetas
      </button>
      <button
        type="button"
        onClick={() => setViewMode("table")}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          viewMode === "table" ? "bg-[#16181d] text-white" : "hover:bg-[#f0e8dc]"
        }`}
      >
        Tabla Comparativa
      </button>
    </div>
  ) : null;

  const renderPriceAndStock = (e: (typeof enriched)[number], compact = false) => {
    if (e.activeIsOutOfStock) {
      return (
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
            <span>⚠ Temporalmente sin stock</span>
          </div>
          {e.inStockAlternatives.length > 0 && (
            <div className="rounded-lg border border-[#e9e1d5] bg-white p-2 text-[11px]">
              <div className="font-bold text-[#1f7a5c] mb-1">
                Alternativas en stock en Amazon.es:
              </div>
              <ul className="space-y-1">
                {e.inStockAlternatives.map((alt) => (
                  <li key={alt.asin} className="flex items-center justify-between gap-2">
                    <a
                      href={alt.detail_page_url || e.fallbackUrl}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="text-[#16181d] font-semibold hover:text-[#d94e34] underline truncate"
                    >
                      {(alt.title || alt.asin).slice(0, 52)}
                    </a>
                    {alt.price_display && (
                      <span className="shrink-0 font-extrabold text-[#1f7a5c]">
                        {alt.price_display}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    if (region === "ES" && liveReady && e.activePriceDisplay) {
      return (
        <div className={compact ? "space-y-0.5" : "space-y-1"}>
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className={`${compact ? "text-sm" : "text-lg"} font-extrabold text-[#16181d]`}>
              {e.activePriceDisplay}
            </span>
            {e.activeListPriceDisplay && e.activeListPriceDisplay !== e.activePriceDisplay && (
              <span className="text-xs text-[#7c8594] line-through">
                {e.activeListPriceDisplay}
              </span>
            )}
            {e.activeSavingsPct !== null && e.activeSavingsPct > 0 && (
              <span className="inline-flex items-center rounded-full bg-[#eaf5f0] px-2 py-0.5 text-[11px] font-extrabold text-[#1f7a5c]">
                -{e.activeSavingsPct}%
              </span>
            )}
          </div>
          {e.activeInStock && (
            <div className="text-[11px] font-bold text-[#1f7a5c]">✓ En stock</div>
          )}
        </div>
      );
    }

    return (
      <span className="text-xs font-semibold text-[#646c7a]">
        {region === "US" ? "Consultar precio en Amazon.com" : "Ver precio actualizado en Amazon.es"}
      </span>
    );
  };

  const renderVariationsSelector = (e: (typeof enriched)[number], compact = false) => {
    if (region !== "ES" || e.variations.length <= 1) return null;
    const activeAsin = e.activeVariation?.asin || e.baseLive?.asin || e.variations[0]?.asin;
    return (
      <div className={compact ? "mt-2" : "mt-3"}>
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#646c7a] mb-1">
          {e.variationDimensions.length > 0
            ? e.variationDimensions.slice(0, 2).join(" / ")
            : "Opciones / Packs"}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {e.variations.slice(0, 5).map((v) => {
            const isSelected = v.asin === activeAsin;
            return (
              <button
                key={v.asin}
                type="button"
                onClick={() =>
                  setSelectedVariationByKey((prev) => ({
                    ...prev,
                    [e.key]: v.asin,
                  }))
                }
                className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? "border-[#16181d] bg-[#16181d] text-white"
                    : "border-[#dfd4c4] bg-white text-[#3a404c] hover:border-[#d94e34]"
                }`}
              >
                <span className="max-w-[110px] truncate inline-block align-bottom">
                  {v.label}
                </span>
                {v.price_display && (
                  <span className={`ml-1 font-extrabold ${isSelected ? "text-[#e89b3c]" : "text-[#1f7a5c]"}`}>
                    · {v.price_display}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderLegalFooter = () => (
    <p className="mt-4 text-[11px] text-[#7c8594] leading-relaxed">
      {hasAnyLivePrice && formattedFetchedAt ? (
        <>
          Precios y disponibilidad de Amazon.es consultados el {formattedFetchedAt} (sujetos a
          cambios). Enlaces de afiliado: como Afiliado de Amazon, FotoBonita percibe ingresos por
          las compras adscritas que cumplen los requisitos aplicables.
        </>
      ) : region === "US" ? (
        <>
          Tienda seleccionada: Amazon.com (envío a EE. UU., México y Latinoamérica) · Enlaces de
          afiliado. Consulta el precio y disponibilidad actualizados directamente en Amazon.
        </>
      ) : (
        <>
          Tienda seleccionada: Amazon.es (España y Europa) · Enlaces de afiliado. Los precios y
          disponibilidad se confirman directamente en Amazon.
        </>
      )}
    </p>
  );

  if (variant === "inline") {
    const first = enriched[0];
    const imgFailed = Boolean(brokenImages[first.key]);
    const showPhoto = Boolean(first.activeImageUrl && !imgFailed);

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
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {showPhoto && (
            <div className="h-28 w-28 sm:h-32 sm:w-32 shrink-0 rounded-xl border border-[#e9e1d5] bg-white p-2.5 flex items-center justify-center shadow-2xs">
              <img
                src={first.activeImageUrl!}
                alt={first.item.name}
                loading="lazy"
                decoding="async"
                onError={() =>
                  setBrokenImages((prev) => ({ ...prev, [first.key]: true }))
                }
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-extrabold text-[#16181d]">{first.item.name}</h3>
            <p className="mt-1 text-sm text-[#4b5563]">{first.item.specs}</p>
            {renderVariationsSelector(first)}
            <div className="mt-2.5">{renderPriceAndStock(first)}</div>
          </div>
          <a
            href={first.activeUrl}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn-primary shrink-0 text-sm self-start sm:self-center"
          >
            Ver en {storeLabel} ↗
          </a>
        </div>
        {hasAnyLivePrice && formattedFetchedAt && (
          <p className="mt-3 text-[10px] text-[#7c8594]">
            Precio Amazon.es actualizado el {formattedFetchedAt} · Enlace de afiliado.
          </p>
        )}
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
        <div className="flex flex-wrap items-center gap-2">
          {viewToggle}
          {regionSwitcher}
        </div>
      </div>

      {viewMode === "table" && showViewToggle ? (
        <div className="mt-5 overflow-x-auto rounded-xl border border-[#e9e1d5]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#faf7f2] border-b border-[#e9e1d5] text-[#646c7a] uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3.5 font-extrabold">Modelo</th>
                <th className="py-3 px-3.5 font-extrabold">Especificaciones clave</th>
                <th className="py-3 px-3.5 font-extrabold">Disponibilidad</th>
                <th className="py-3 px-3.5 font-extrabold text-right">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e8dc]">
              {enriched.map((e) => {
                const imgFailed = Boolean(brokenImages[e.key]);
                const showPhoto = Boolean(e.activeImageUrl && !imgFailed);
                return (
                  <tr key={e.key} className="hover:bg-[#faf7f2]/60 transition-colors">
                    <td className="py-3.5 px-3.5 align-top">
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-14 shrink-0 rounded-lg border border-[#e9e1d5] bg-white p-1.5 flex items-center justify-center">
                          {showPhoto ? (
                            <img
                              src={e.activeImageUrl!}
                              alt={e.item.name}
                              loading="lazy"
                              decoding="async"
                              onError={() =>
                                setBrokenImages((prev) => ({ ...prev, [e.key]: true }))
                              }
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <CategoryFallbackIcon type={e.item.categoryType} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-[#16181d] px-2 py-0.5 text-[10px] font-bold text-[#faf7f2]">
                            {e.item.badge}
                          </span>
                          <div className="mt-1 text-sm font-extrabold text-[#16181d] leading-snug">
                            {e.item.name}
                          </div>
                          {renderVariationsSelector(e, true)}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3.5 align-top text-[#4b5563] leading-relaxed max-w-[260px]">
                      {e.item.specs}
                    </td>
                    <td className="py-3.5 px-3.5 align-top whitespace-nowrap">
                      {renderPriceAndStock(e, true)}
                    </td>
                    <td className="py-3.5 px-3.5 align-top text-right whitespace-nowrap">
                      <a
                        href={e.activeUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#d94e34] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#b83c25] transition-colors"
                      >
                        Ver en {storeLabel} ↗
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className={`mt-5 grid gap-4 ${
            enriched.length === 2
              ? "sm:grid-cols-2"
              : "sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {enriched.map((e) => {
            const imgFailed = Boolean(brokenImages[e.key]);
            const showPhoto = Boolean(e.activeImageUrl && !imgFailed);
            return (
              <div
                key={e.key}
                className="flex flex-col justify-between rounded-xl border border-[#e9e1d5] bg-[#faf7f2]/70 p-4 hover:border-[#d94e34]/50 transition-colors"
              >
                <div>
                  <div className="mb-3 flex h-40 w-full items-center justify-center rounded-xl border border-[#ece4d8] bg-white p-3">
                    {showPhoto ? (
                      <img
                        src={e.activeImageUrl!}
                        alt={e.item.name}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [e.key]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1.5 text-center">
                        <CategoryFallbackIcon type={e.item.categoryType} />
                        <span className="text-[11px] font-semibold text-[#8a93a2]">
                          {storeLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <span className="inline-block rounded-full bg-[#16181d] px-2.5 py-0.5 text-[11px] font-bold text-[#faf7f2]">
                    {e.item.badge}
                  </span>
                  <h3 className="mt-2.5 text-base font-extrabold text-[#16181d] leading-snug">
                    {e.item.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#4b5563] leading-relaxed">
                    {e.item.specs}
                  </p>
                  {renderVariationsSelector(e)}
                </div>

                <div className="mt-4 pt-3 border-t border-[#e9e1d5] space-y-3">
                  <div>{renderPriceAndStock(e)}</div>
                  <a
                    href={e.activeUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#d94e34] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#b83c25] transition-colors"
                  >
                    Ver en {storeLabel} ↗
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {renderLegalFooter()}
    </section>
  );
}
