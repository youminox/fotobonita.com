"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { type AmazonRegion, detectUserAmazonRegion } from "@/lib/amazon";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/site";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
}

interface RecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonRegion;
  specs?: string | null;
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  articles?: RecommendedArticle[];
  products?: RecommendedProduct[];
  options?: string[];
}

const K_MSG = "fb_chat_messages_v1";
const K_SESS = "fb_chat_session_v1";
const K_VIS = "fb_chat_visitor_v1";

const INITIAL_QUICK = [
  "¿Instax Mini 12 o Mini Evo?",
  "¿Canon SELPHY CP1500 o Kodak Mini 3 Retro?",
  "¿Qué cartucho usa mi Polaroid?",
  "Mi Instax parpadea y no dispara",
];

function getVisitorId(): string {
  try {
    let v = localStorage.getItem(K_VIS);
    if (!v) {
      v = `fb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(K_VIS, v);
    }
    return v;
  } catch {
    return "fb_guest";
  }
}

function trackChatClick(
  sessionId: string | null,
  url: string,
  title: string,
  category?: string
) {
  fetch(CHAT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "track_click",
      session_id: sessionId,
      visitor_id: getVisitorId(),
      article_title: title,
      category: category || undefined,
      target_url: url,
      page_url: typeof window !== "undefined" ? window.location.href : "",
    }),
  }).catch(() => {});
}

function RichMessage({
  text,
  sessionId,
}: {
  text: string;
  sessionId: string | null;
}) {
  return (
    <>
      {text.split("\n").map((line, li) => {
        if (!line.trim()) return <div key={li} className="h-1.5" />;
        const parts = line.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*)/g);
        return (
          <p key={li} className="mb-1.5 leading-relaxed last:mb-0">
            {parts.map((p, i) => {
              const linkMatch = p.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
              if (linkMatch) {
                const isAmazon = /^https?:\/\/(?:www\.)?amazon\./i.test(linkMatch[2]);
                return (
                  <a
                    key={i}
                    href={linkMatch[2]}
                    target={isAmazon ? "_blank" : undefined}
                    rel={isAmazon ? "nofollow sponsored noopener noreferrer" : undefined}
                    onClick={() =>
                      trackChatClick(
                        sessionId,
                        linkMatch[2],
                        linkMatch[1],
                        isAmazon ? "amazon-inline" : "article-inline"
                      )
                    }
                    className="font-bold text-[#d94e34] underline decoration-[#e89b3c] underline-offset-2"
                  >
                    {linkMatch[1]}
                  </a>
                );
              }
              const boldMatch = p.match(/^\*\*([^*]+)\*\*$/);
              if (boldMatch) return <strong key={i}>{boldMatch[1]}</strong>;
              return <span key={i}>{p}</span>;
            })}
          </p>
        );
      })}
    </>
  );
}

function ChatProductCard({
  product,
  sessionId,
}: {
  product: RecommendedProduct;
  sessionId: string | null;
}) {
  const [imgErr, setImgErr] = useState(false);
  const showLiveEsPrice =
    product.live === true &&
    product.region === "ES" &&
    Boolean(product.price_display) &&
    !product.is_out_of_stock;
  const storeName = product.region === "US" ? "Amazon.com" : "Amazon.es";

  return (
    <div className="rounded-xl border border-[#e4dacb] bg-white p-2.5 shadow-2xs flex gap-2.5 items-start">
      {product.image_url && !imgErr && (
        <div className="h-14 w-14 shrink-0 rounded-lg border border-[#f0e8dc] bg-white p-1 flex items-center justify-center">
          <img
            src={product.image_url}
            alt={product.title}
            loading="lazy"
            decoding="async"
            onError={() => setImgErr(true)}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        {product.badge && (
          <span className="inline-block rounded-full bg-[#16181d] px-2 py-0.5 text-[10px] font-bold text-[#faf7f2]">
            {product.badge}
          </span>
        )}
        <div className="mt-1 text-xs font-extrabold text-[#16181d] leading-snug line-clamp-2">
          {product.title}
        </div>

        {product.live === true && product.region === "ES" && product.is_out_of_stock ? (
          <div className="mt-1 text-[10px] font-bold text-amber-700">
            ⚠ Temporalmente sin stock
          </div>
        ) : showLiveEsPrice ? (
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-[#16181d]">
              {product.price_display}
            </span>
            {product.list_price_display &&
              product.list_price_display !== product.price_display && (
                <span className="text-[10px] text-[#7c8594] line-through">
                  {product.list_price_display}
                </span>
              )}
            {typeof product.savings_percentage === "number" &&
              product.savings_percentage > 0 && (
                <span className="rounded-full bg-[#eaf5f0] px-1.5 py-0.5 text-[10px] font-extrabold text-[#1f7a5c]">
                  -{product.savings_percentage}%
                </span>
              )}
            {product.in_stock && (
              <span className="text-[10px] font-bold text-[#1f7a5c]">✓ En stock</span>
            )}
          </div>
        ) : null}

        <a
          href={product.url}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          onClick={() =>
            trackChatClick(sessionId, product.url, product.title, "amazon-chat-card")
          }
          className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#d94e34] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#b83c25] transition-colors"
        >
          Ver en {storeName} ↗
        </a>
      </div>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [welcome, setWelcome] = useState(
    "¡Hola! Soy el asesor virtual de FotoBonita. Pregúntame qué cámara instantánea o impresora portátil elegir, qué cartucho es compatible o cómo arreglar fotos borrosas o quemadas."
  );
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const loadedCfg = useRef(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    try {
      const m = localStorage.getItem(K_MSG);
      const s = localStorage.getItem(K_SESS);
      if (m) setMsgs(JSON.parse(m));
      if (s) setSessionId(s);
    } catch {
      // ignore
    }
    const openHandler = () => setOpen(true);
    const regionHandler = (ev: Event) => {
      const next = (ev as CustomEvent<AmazonRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener(OPEN_CHAT_EVENT, openHandler);
    window.addEventListener("fb-region-change", regionHandler);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, openHandler);
      window.removeEventListener("fb-region-change", regionHandler);
    };
  }, []);

  useEffect(() => {
    if (!open || loadedCfg.current) return;
    loadedCfg.current = true;
    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((c) => {
        if (c.is_enabled === false) setEnabled(false);
        if (c.welcome_message) setWelcome(c.welcome_message);
      })
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading, open]);

  if (!enabled) return null;

  const sendText = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    const currentRegion = detectUserAmazonRegion() || region;
    const userMsg: ChatMsg = { id: `u_${Date.now()}`, role: "user", content: clean };
    const nextMsgs = [...msgs, userMsg];
    setMsgs(nextMsgs);
    setInput("");
    setLoading(true);
    try {
      localStorage.setItem(K_MSG, JSON.stringify(nextMsgs.slice(-24)));
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          session_id: sessionId,
          visitor_id: getVisitorId(),
          page_url: window.location.href,
          region: currentRegion,
        }),
      });
      const data = await res.json();
      if (data.session_id) {
        setSessionId(data.session_id);
        localStorage.setItem(K_SESS, data.session_id);
      }
      const botMsg: ChatMsg = {
        id: `a_${Date.now()}`,
        role: "assistant",
        content:
          data.reply || "No pude responder ahora mismo. Inténtalo de nuevo en unos segundos.",
        articles: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
        products: Array.isArray(data.recommended_products) ? data.recommended_products : [],
        options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
      };
      const updated = [...nextMsgs, botMsg];
      setMsgs(updated);
      localStorage.setItem(K_MSG, JSON.stringify(updated.slice(-24)));
    } catch {
      setMsgs((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: "assistant",
          content: "Hubo un error de conexión con el asistente. Por favor, inténtalo nuevamente.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendText(input);
  };

  return (
    <div className="fixed bottom-16 sm:bottom-5 right-4 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir chat asesor de FotoBonita"
          className="flex items-center gap-2 rounded-full bg-[#16181d] px-4 py-3 text-sm font-bold text-[#faf7f2] shadow-xl hover:bg-[#d94e34] transition-colors cursor-pointer"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#86efac]" />
          Asesor Instantáneo
        </button>
      ) : (
        <div className="w-[min(390px,calc(100vw-24px))] rounded-2xl border border-[#e4dacb] bg-white shadow-2xl overflow-hidden flex flex-col max-h-[580px]">
          <div className="flex items-center justify-between bg-[#16181d] px-4 py-3 text-white">
            <div>
              <div className="text-sm font-extrabold">Asesor FotoBonita</div>
              <div className="text-[11px] text-[#e89b3c]">
                Cámaras, impresoras y cartuchos · {region === "ES" ? "Amazon.es" : "Amazon.com"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-lg px-2 py-1 text-xs font-bold text-[#d6dce6] hover:bg-white/10 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#faf7f2] p-3.5 space-y-3 text-sm">
            <div className="rounded-xl bg-white border border-[#e4dacb] p-3 text-[#16181d]">
              {welcome}
            </div>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-1.5">
                {INITIAL_QUICK.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendText(q)}
                    className="rounded-full border border-[#d94e34]/40 bg-white px-2.5 py-1 text-xs font-semibold text-[#b83c25] hover:bg-[#d94e34] hover:text-white transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {msgs.map((m, idx) => (
              <div
                key={m.id}
                className={`flex flex-col gap-2 ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-[13px] ${
                    m.role === "user"
                      ? "bg-[#16181d] text-white"
                      : "bg-white border border-[#e4dacb] text-[#16181d]"
                  }`}
                >
                  <RichMessage text={m.content} sessionId={sessionId} />
                </div>

                {m.role === "assistant" && m.products && m.products.length > 0 && (
                  <div className="w-full max-w-[94%] space-y-2">
                    {m.products.slice(0, 3).map((prod, pi) => (
                      <ChatProductCard
                        key={`${m.id}-p-${prod.asin || prod.id || pi}`}
                        product={prod}
                        sessionId={sessionId}
                      />
                    ))}
                  </div>
                )}

                {m.role === "assistant" &&
                  idx === msgs.length - 1 &&
                  m.options &&
                  m.options.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[94%]">
                      {m.options.slice(0, 3).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => sendText(opt)}
                          className="rounded-full border border-[#e4dacb] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3a404c] hover:border-[#d94e34] hover:text-[#b83c25] transition-colors cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="text-xs font-semibold text-[#646c7a] px-2">Escribiendo respuesta…</div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#e4dacb] bg-white p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre cámaras o películas…"
              className="flex-1 rounded-xl border border-[#e4dacb] bg-[#faf7f2] px-3 py-2 text-xs text-[#16181d] focus:outline-none focus:border-[#d94e34]"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#d94e34] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#b83c25] disabled:opacity-50 cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
