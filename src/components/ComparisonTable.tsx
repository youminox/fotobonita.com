"use client";

import { useEffect, useState } from "react";
import {
  type AmazonRegion,
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

const BUYABLE_HEADER_RE =
  /^(modelo|sistema|formato|pel[íi]cula|cartucho|c[áa]mara|impresora|pack|soporte|rotulador|opci[óo]n|equipo|producto|funda|[áa]lbum|tr[íi]pode|marco|kit|bater[íi]a|correa)/i;

const NON_BUYABLE_ROW_RE =
  /^(par[áa]metro|criterio|escenario|modo|indicador|s[íi]ntoma|patr[óo]n|condici[óo]n|rango|componente|m[ée]todo|estado|luz|error|problema|causa|paso|distancia|temperatura|tipo de control|esc[áa]ner)/i;

function cleanQueryLabel(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, " ")
    .replace(/[·•|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function ComparisonTable({
  columns,
  rows,
  docType,
}: {
  columns: string[];
  rows: string[][];
  docType: "transactional" | "informational";
}) {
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
      window.localStorage.setItem("fb_amazon_region_v2", next);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent<AmazonRegion>("fb-region-change", { detail: next }));
  };

  if (!rows || rows.length === 0) return null;

  const firstColHeader = (columns[0] || "").trim();
  const hasBuyableHeader = docType === "transactional" || BUYABLE_HEADER_RE.test(firstColHeader);
  const buyableRowFlags = rows.map((row) => {
    const label = cleanQueryLabel(row[0] || "");
    if (!hasBuyableHeader || label.length < 4) return false;
    if (NON_BUYABLE_ROW_RE.test(label)) return false;
    return true;
  });
  const showOfferCol = buyableRowFlags.some(Boolean);
  const storeLabel = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <section className="mb-8 rounded-2xl border border-[#e4dacb] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-lg font-extrabold text-[#16181d]">
          Tabla Técnica Comparativa
        </h2>
        {showOfferCol && (
          <div className="inline-flex items-center gap-1 rounded-full border border-[#e4dacb] bg-[#faf7f2] px-2 py-0.5 text-[11px] font-bold text-[#4b5563]">
            <span className="px-1">Ofertas:</span>
            <button
              type="button"
              onClick={() => switchRegion("ES")}
              className={`rounded-full px-2 py-0.5 transition-colors cursor-pointer ${
                region === "ES" ? "bg-[#16181d] text-white" : "hover:bg-[#e9e1d5]"
              }`}
            >
              España
            </button>
            <button
              type="button"
              onClick={() => switchRegion("US")}
              className={`rounded-full px-2 py-0.5 transition-colors cursor-pointer ${
                region === "US" ? "bg-[#16181d] text-white" : "hover:bg-[#e9e1d5]"
              }`}
            >
              USA / Latam
            </button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#16181d] text-white">
              {columns.map((c, idx) => (
                <th key={idx} className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                  {c}
                </th>
              ))}
              {showOfferCol && (
                <th className="px-3.5 py-2.5 font-bold whitespace-nowrap text-right">
                  Precio
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => {
              const query = cleanQueryLabel(row[0] || "");
              return (
                <tr key={rIdx} className="border-t border-[#e4dacb] even:bg-[#faf7f2]/70">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-3.5 py-2.5 ${
                        cIdx === 0 ? "font-bold text-[#16181d]" : "text-[#3a404c]"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                  {showOfferCol && (
                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      {buyableRowFlags[rIdx] ? (
                        <a
                          href={buildAmazonSearchUrl(query, region)}
                          target="_blank"
                          rel="nofollow sponsored noopener"
                          aria-label={`Ver precio de ${query} en ${storeLabel}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#d94e34] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#b83c25] transition-colors"
                        >
                          Ver oferta ↗
                        </a>
                      ) : (
                        <span className="text-[#9ca3af]">—</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {showOfferCol && region === "US" && (
        <p className="mt-2.5 text-[11px] text-[#646c7a]">
          Enlaces a Amazon.com con envío disponible a EE. UU., México y Latinoamérica.
        </p>
      )}
    </section>
  );
}
