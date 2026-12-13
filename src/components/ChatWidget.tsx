"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/site";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  articles?: RecommendedArticle[];
  options?: string[];
}

const K_MSG = "fb_chat_messages_v1";
const K_SESS = "fb_chat_session_v1";
const K_VIS = "fb_chat_visitor_v1";

const INITIAL_QUICK = [
  "¿Instax Mini 12 o Mini Evo?",
  "¿Qué cartucho usa mi Polaroid?",
  "Mejor impresora portátil móvil",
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

function RichMessage({
  text,
  sessionId,
}: {
  text: string;
  sessionId: string | null;
}) {
  const trackClick = (url: string, title: string) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: getVisitorId(),
        article_title: title,
        target_url: url,
        page_url: typeof window !== "undefined" ? window.location.href : "",
      }),
    }).catch(() => {});
  };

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
                return (
                  <a
                    key={i}
                    href={linkMatch[2]}
                    onClick={() => trackClick(linkMatch[2], linkMatch[1])}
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

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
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
    try {
      const m = localStorage.getItem(K_MSG);
      const s = localStorage.getItem(K_SESS);
      if (m) setMsgs(JSON.parse(m));
      if (s) setSessionId(s);
    } catch {
      // ignore
    }
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, handler);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, handler);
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
        content: data.reply || "No pude responder ahora mismo. Inténtalo de nuevo en unos segundos.",
        articles: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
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
        <div className="w-[min(370px,calc(100vw-24px))] rounded-2xl border border-[#e4dacb] bg-white shadow-2xl overflow-hidden flex flex-col max-h-[540px]">
          <div className="flex items-center justify-between bg-[#16181d] px-4 py-3 text-white">
            <div>
              <div className="text-sm font-extrabold">Asesor FotoBonita</div>
              <div className="text-[11px] text-[#e89b3c]">Cámaras, impresoras y cartuchos</div>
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

            {msgs.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13px] ${
                    m.role === "user"
                      ? "bg-[#16181d] text-white"
                      : "bg-white border border-[#e4dacb] text-[#16181d]"
                  }`}
                >
                  <RichMessage text={m.content} sessionId={sessionId} />
                </div>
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
