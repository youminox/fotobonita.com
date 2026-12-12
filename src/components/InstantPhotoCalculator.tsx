"use client";

import { useEffect, useState } from "react";
import {
  type AmazonRegion,
  buildAmazonProductUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

type FormatKey = "instax-mini" | "instax-square" | "instax-wide" | "polaroid-itype" | "kodak-4pass" | "zink";

const FORMATS: Record<
  FormatKey,
  {
    name: string;
    sizeMm: string;
    shotsPerPack: number;
    costEurPerShot: number;
    costUsdPerShot: number;
    developTime: string;
    packProductId: string;
    cameraProductId: string;
    bestFor: string;
  }
> = {
  "instax-mini": {
    name: "Fujifilm Instax Mini",
    sizeMm: "54 × 86 mm",
    shotsPerPack: 10,
    costEurPerShot: 0.85,
    costUsdPerShot: 0.88,
    developTime: "90 segundos",
    packProductId: "instax-mini-film-40",
    cameraProductId: "instax-mini-12",
    bestFor: "Bodas, fiestas, viajes y álbumes de firmas (mejor relación costo/calidad)",
  },
  "instax-square": {
    name: "Fujifilm Instax Square",
    sizeMm: "72 × 86 mm",
    shotsPerPack: 10,
    costEurPerShot: 1.05,
    costUsdPerShot: 1.08,
    developTime: "90 segundos",
    packProductId: "instax-square-film-20",
    cameraProductId: "instax-sq1",
    bestFor: "Retratos cuadrados 1:1 con estética retro y revelado rápido",
  },
  "instax-wide": {
    name: "Fujifilm Instax Wide",
    sizeMm: "108 × 86 mm",
    shotsPerPack: 10,
    costEurPerShot: 1.08,
    costUsdPerShot: 1.12,
    developTime: "90 segundos",
    packProductId: "instax-wide-film-20",
    cameraProductId: "instax-wide-400",
    bestFor: "Fotos grupales en bodas, paisajes y recuerdos de gran tamaño",
  },
  "polaroid-itype": {
    name: "Polaroid i-Type / 600",
    sizeMm: "88 × 107 mm",
    shotsPerPack: 8,
    costEurPerShot: 1.98,
    costUsdPerShot: 2.05,
    developTime: "10–15 minutos",
    packProductId: "polaroid-film-itype-doble",
    cameraProductId: "polaroid-now-gen2",
    bestFor: "Estética clásica icónica de gran formato y regalos premium",
  },
  "kodak-4pass": {
    name: "Kodak 4PASS (Sublimación)",
    sizeMm: "76 × 76 mm",
    shotsPerPack: 30,
    costEurPerShot: 0.44,
    costUsdPerShot: 0.42,
    developTime: "Instantáneo (laminada)",
    packProductId: "kodak-cartucho-4pass-60",
    cameraProductId: "kodak-mini-shot-3-retro",
    bestFor: "Imprimir muchas fotos económicas resistentes al agua y huellas",
  },
  zink: {
    name: "Papel ZINK 2×3\" (Sin tinta)",
    sizeMm: "50 × 76 mm",
    shotsPerPack: 10,
    costEurPerShot: 0.52,
    costUsdPerShot: 0.5,
    developTime: "Instantáneo (adhesiva)",
    packProductId: "canon-zoemini-2",
    cameraProductId: "canon-zoemini-2",
    bestFor: "Diarios creativos, scrapbooking y pegatinas directas desde el móvil",
  },
};

export default function InstantPhotoCalculator() {
  const [format, setFormat] = useState<FormatKey>("instax-mini");
  const [guestsOrDays, setGuestsOrDays] = useState(60);
  const [mode, setMode] = useState<"event" | "travel">("event");
  const [wasteBuffer, setWasteBuffer] = useState(15);
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const spec = FORMATS[format];
  const basePhotos = mode === "event" ? Math.round(guestsOrDays * 1.4) : Math.round(guestsOrDays * 8);
  const totalPhotos = Math.ceil(basePhotos * (1 + wasteBuffer / 100));
  const cartridgesNeeded = Math.ceil(totalPhotos / spec.shotsPerPack);
  const actualShots = cartridgesNeeded * spec.shotsPerPack;
  const unitCost = region === "ES" ? spec.costEurPerShot : spec.costUsdPerShot;
  const currency = region === "ES" ? "€" : "$";
  const estimatedTotal = (actualShots * unitCost).toFixed(2);

  const packUrl = buildAmazonProductUrl({ id: spec.packProductId }, region);
  const camUrl = buildAmazonProductUrl({ id: spec.cameraProductId }, region);

  return (
    <section
      id="calculadora"
      className="rounded-3xl border border-[#e4dacb] bg-white p-6 sm:p-8 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#f0e8dc]">
        <div>
          <span className="inline-block rounded-full bg-[#eaf5f0] px-3 py-1 text-xs font-extrabold text-[#1f7a5c]">
            Herramienta interactiva gratuita
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#16181d]">
            Calculadora de Cartuchos y Costo Real por Foto
          </h2>
          <p className="mt-1 text-sm text-[#646c7a]">
            Calcula cuántos paquetes de película necesitas para tu boda, fiesta o viaje sin quedarte corto ni pagar de más por disparo.
          </p>
        </div>
        <div className="inline-flex rounded-full border border-[#e4dacb] bg-[#faf7f2] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setRegion("ES")}
            className={`rounded-full px-3 py-1 cursor-pointer ${region === "ES" ? "bg-[#16181d] text-white" : "text-[#4b5563]"}`}
          >
            EUR (€ · España)
          </button>
          <button
            type="button"
            onClick={() => setRegion("US")}
            className={`rounded-full px-3 py-1 cursor-pointer ${region === "US" ? "bg-[#16181d] text-white" : "text-[#4b5563]"}`}
          >
            USD ($ · USA/Latam)
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#646c7a] mb-2">
              1. Escenario de uso
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMode("event");
                  setGuestsOrDays(60);
                }}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  mode === "event"
                    ? "border-[#d94e34] bg-[#d94e34]/8 ring-1 ring-[#d94e34]"
                    : "border-[#e4dacb] bg-[#faf7f2]/50 hover:border-[#c9b9a3]"
                }`}
              >
                <div className="text-sm font-extrabold text-[#16181d]">Boda, Cumpleaños o Evento</div>
                <div className="text-xs text-[#646c7a]">Calculado por número de invitados</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("travel");
                  setGuestsOrDays(7);
                }}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  mode === "travel"
                    ? "border-[#d94e34] bg-[#d94e34]/8 ring-1 ring-[#d94e34]"
                    : "border-[#e4dacb] bg-[#faf7f2]/50 hover:border-[#c9b9a3]"
                }`}
              >
                <div className="text-sm font-extrabold text-[#16181d]">Viaje o Diario Personal</div>
                <div className="text-xs text-[#646c7a]">Calculado por días de aventura</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#646c7a] mb-2">
              2. Formato de cámara o impresora
            </label>
            <div className="grid sm:grid-cols-2 gap-2">
              {(Object.keys(FORMATS) as FormatKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFormat(k)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    format === k
                      ? "border-[#16181d] bg-[#16181d] text-white"
                      : "border-[#e4dacb] bg-white text-[#16181d] hover:border-[#d94e34]"
                  }`}
                >
                  <div className="text-sm font-bold">{FORMATS[k].name}</div>
                  <div className={`text-[11px] ${format === k ? "text-[#d6dce6]" : "text-[#646c7a]"}`}>
                    {FORMATS[k].sizeMm} · {FORMATS[k].shotsPerPack} fotos/pack
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#e4dacb] bg-[#faf7f2]/60 p-4">
              <div className="flex justify-between text-xs font-bold text-[#3a404c] mb-2">
                <span>{mode === "event" ? "Invitados estimados" : "Días de viaje"}</span>
                <span className="text-[#d94e34] font-extrabold">{guestsOrDays}</span>
              </div>
              <input
                type="range"
                min={mode === "event" ? 10 : 2}
                max={mode === "event" ? 250 : 30}
                value={guestsOrDays}
                onChange={(e) => setGuestsOrDays(Number(e.target.value))}
                className="w-full accent-[#d94e34]"
              />
            </div>

            <div className="rounded-xl border border-[#e4dacb] bg-[#faf7f2]/60 p-4">
              <div className="flex justify-between text-xs font-bold text-[#3a404c] mb-2">
                <span>Margen por fotos repetidas/movidas</span>
                <span className="text-[#1f7a5c] font-extrabold">+{wasteBuffer}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={35}
                step={5}
                value={wasteBuffer}
                onChange={(e) => setWasteBuffer(Number(e.target.value))}
                className="w-full accent-[#1f7a5c]"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#16181d] p-6 text-white flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#e89b3c]">
              Resultado para {spec.name}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/8 p-3.5">
                <div className="text-[11px] text-[#b4becb]">Cartuchos a comprar</div>
                <div className="mt-1 text-3xl font-extrabold text-white">{cartridgesNeeded}</div>
                <div className="text-[11px] text-[#e89b3c]">{actualShots} fotos totales</div>
              </div>
              <div className="rounded-xl bg-white/8 p-3.5">
                <div className="text-[11px] text-[#b4becb]">Presupuesto estimado</div>
                <div className="mt-1 text-3xl font-extrabold text-white">
                  {currency}
                  {estimatedTotal}
                </div>
                <div className="text-[11px] text-[#86efac]">
                  ~{currency}
                  {unitCost.toFixed(2)} / foto
                </div>
              </div>
            </div>

            <ul className="mt-4 space-y-1.5 text-xs text-[#d6dce6]">
              <li>• Medidas físicas: <strong className="text-white">{spec.sizeMm}</strong></li>
              <li>• Tiempo de revelado: <strong className="text-white">{spec.developTime}</strong></li>
              <li>• Ideal para: {spec.bestFor}</li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href={packUrl}
              target="_blank"
              rel="nofollow sponsored noopener"
              className="btn-primary w-full text-sm text-center"
            >
              Ver packs ahorro de {spec.name} en Amazon ↗
            </a>
            <a
              href={camUrl}
              target="_blank"
              rel="nofollow sponsored noopener"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/20 px-4 py-2.5 text-xs font-bold text-[#faf7f2] hover:bg-white/10 transition-colors"
            >
              Ver cámara / impresora recomendada ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
