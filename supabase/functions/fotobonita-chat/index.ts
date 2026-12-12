import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// FotoBonita.com · Chat IA (gpt-4o-mini por defecto) · Conversaciones registradas en el dashboard de charlielingan.com
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://fotobonita.com";
const SOURCE_DOMAIN = "fotobonita.com";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const WELCOME =
  "¡Hola! Soy el asistente de FotoBonita. Te ayudo a elegir cámara instantánea Instax o Polaroid, impresora portátil para tu celular, saber qué cartucho es compatible y resolver fallos de impresión. ¿En qué te ayudo hoy?";

interface ArticleRow {
  slug: string;
  title: string;
  category: string;
  category_name: string;
  excerpt: string | null;
  featured_image: string | null;
  read_time: string | null;
  search_text: string | null;
}

interface ArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

function calculateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (model.includes("mini")) return Number((promptTokens * 0.00000015 + completionTokens * 0.0000006).toFixed(6));
  return Number((promptTokens * 0.0000025 + completionTokens * 0.00001).toFixed(6));
}

const norm = (s: string) =>
  (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
const STOPWORDS = new Set([
  "como", "cual", "cuales", "que", "quien", "donde", "cuando", "por", "para", "con", "sin",
  "una", "uno", "unos", "unas", "los", "las", "del", "al", "hola", "buenas", "quiero", "puedo",
  "saber", "dime", "favor", "recomienda", "mejor", "mejores", "sobre", "este", "esta", "mas",
  "muy", "hay", "tiene", "son", "todo", "toda", "guia", "pagina", "foto", "fotos", "camara",
]);
const extractTokens = (text: string) =>
  Array.from(new Set(norm(text).split(" ").filter((w) => w.length >= 3 && !STOPWORDS.has(w))));

let catalogCache: { at: number; rows: ArticleRow[] } | null = null;
async function loadCatalog(): Promise<ArticleRow[]> {
  if (catalogCache && Date.now() - catalogCache.at < 10 * 60 * 1000 && catalogCache.rows.length > 0) {
    return catalogCache.rows;
  }
  const { data } = await supabase
    .from("fotobonita_articles")
    .select("slug, title, category, category_name, excerpt, featured_image, read_time, search_text")
    .eq("active", true)
    .limit(2000);
  const rows = (data || []) as ArticleRow[];
  catalogCache = { at: Date.now(), rows };
  return rows;
}

function findMatchingArticles(rows: ArticleRow[], query: string, limit = 3): ArticleCard[] {
  const tokens = extractTokens(query);
  if (tokens.length === 0 || rows.length === 0) return [];
  const scored: { row: ArticleRow; score: number }[] = [];
  for (const r of rows) {
    const hay = norm(`${r.title} ${r.category_name} ${r.search_text || ""}`);
    const titleNorm = norm(r.title);
    let score = 0;
    for (const tk of tokens) {
      if (titleNorm.includes(tk)) score += 3;
      else if (hay.includes(tk)) score += 1;
    }
    if (score > 0) scored.push({ row: r, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ row }) => ({
    slug: row.slug,
    title: row.title,
    category: row.category,
    categoryName: row.category_name,
    url: `${SITE}/${row.category}/${row.slug}/`,
    readTime: row.read_time || "6 min",
    excerpt: row.excerpt || "",
  }));
}

const jsonResp = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: cfgRow } = await supabase.from("fotobonita_chat_config").select("*").eq("id", "default").maybeSingle();
    const config = cfgRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.35,
      max_messages_per_session: 30,
      daily_budget_usd: 5.0,
      welcome_message: WELCOME,
      custom_instructions: "",
    };
    const publicConfig = {
      is_enabled: config.is_enabled,
      ai_model: ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini",
      welcome_message: config.welcome_message,
    };

    if (req.method === "GET") return jsonResp(publicConfig);
    const body = await req.json().catch(() => ({}));
    if (body.mode === "config") return jsonResp(publicConfig);

    if (body.mode === "track_click") {
      const targetUrl = String(body.target_url || "").slice(0, 500);
      if (targetUrl) {
        await supabase.from("fotobonita_chat_clicks").insert({
          session_id: body.session_id || null,
          visitor_id: String(body.visitor_id || "").slice(0, 120) || null,
          article_slug: String(body.article_slug || "").slice(0, 200) || null,
          article_title: String(body.article_title || "").slice(0, 240) || null,
          category: String(body.category || "").slice(0, 100) || null,
          target_url: targetUrl,
          page_url: String(body.page_url || SITE).slice(0, 500),
        });
        if (body.session_id) {
          const { data: sRow } = await supabase
            .from("fotobonita_chat_sessions")
            .select("clicks_count, clicked_urls")
            .eq("id", body.session_id)
            .maybeSingle();
          if (sRow) {
            const urls = Array.isArray(sRow.clicked_urls) ? [...sRow.clicked_urls, targetUrl] : [targetUrl];
            await supabase
              .from("fotobonita_chat_sessions")
              .update({ clicks_count: (sRow.clicks_count || 0) + 1, clicked_urls: urls.slice(-20) })
              .eq("id", body.session_id);
          }
        }
      }
      return jsonResp({ ok: true });
    }

    if (!config.is_enabled) {
      return jsonResp({
        reply: "El asistente está pausado temporalmente. Explora nuestras guías de cámaras Instax, Polaroid e impresoras portátiles desde el menú superior.",
        recommended_articles: [],
        suggested_options: [],
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 800);
    if (!userMessage) return jsonResp({ error: "Mensaje vacío" }, 400);
    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || `${SITE}/`).slice(0, 500);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);

    const utcMidnight = new Date();
    utcMidnight.setUTCHours(0, 0, 0, 0);
    const { data: todaySessions } = await supabase
      .from("fotobonita_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", utcMidnight.toISOString());
    const spentToday = (todaySessions || []).reduce(
      (acc: number, row: { estimated_cost_usd: number }) => acc + Number(row.estimated_cost_usd || 0),
      0
    );
    if (spentToday >= Number(config.daily_budget_usd || 5.0)) {
      return jsonResp({
        reply: "Hemos alcanzado el límite diario de consultas del asistente. Puedes usar nuestra calculadora de cartuchos y costo por foto en la portada.",
        recommended_articles: [],
        suggested_options: [],
      });
    }
    const activeModel = ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini";

    let sessionId: string | null = body.session_id || null;
    let sessionRow: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data } = await supabase.from("fotobonita_chat_sessions").select("*").eq("id", sessionId).maybeSingle();
      if (data) sessionRow = data;
      else sessionId = null;
    }
    if (!sessionId) {
      const { data: created } = await supabase
        .from("fotobonita_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          model_used: activeModel,
        })
        .select("*")
        .single();
      sessionRow = created;
      sessionId = created?.id || null;
    }

    const currentMsgCount = Number(sessionRow?.messages_count || 0);
    if (currentMsgCount >= Number(config.max_messages_per_session || 30)) {
      return jsonResp({
        session_id: sessionId,
        reply: "Has alcanzado el máximo de mensajes de esta sesión. Puedes consultar nuestras comparativas o abrir una nueva sesión más tarde.",
        recommended_articles: [],
        suggested_options: [],
      });
    }

    const { data: historyRows } = sessionId
      ? await supabase
          .from("fotobonita_chat_messages")
          .select("role, content")
          .eq("session_id", sessionId)
          .order("created_at", { ascending: true })
          .limit(12)
      : { data: [] };

    const catalog = await loadCatalog();
    const matched = findMatchingArticles(catalog, userMessage, 3);
    const contextArticles = matched
      .map((a) => `- [${a.title}](${a.url}) (${a.categoryName}): ${a.excerpt}`)
      .join("\n");

    const systemPrompt = `Eres el asesor experto de FotoBonita.com en español, especializado en fotografía instantánea (Fujifilm Instax Mini/Square/Wide, Polaroid Now/Now+/Go/I-2, Kodak Mini Shot/Printomatic, Lomography), impresoras fotográficas portátiles (Instax Link, Canon Selphy CP1500/QX20, Zoemini, Polaroid Hi-Print, Kodak Dock/Retro, Xiaomi), compatibilidad exacta de cartuchos/películas (medidas en mm, 10 fotos en Instax vs 8 en Polaroid, i-Type vs 600 vs SX-70, ZINK vs 4PASS), cámaras infantiles térmicas y solución de fallos (luces LED parpadeantes, fotos blancas/negras/borrosas, rodillos, viajes con rayos X).

Reglas de respuesta:
- Responde siempre en español claro, directo y práctico (máximo 150 palabras salvo comparativa puntual).
- Da datos técnicos reales (medidas en mm, número de fotos por cartucho, costo aproximado por foto, tipo de batería AA vs USB-C).
- Si hay guías relevantes en FotoBonita, enlázalas con markdown [Título](URL).
- Termina sugiriendo 2 preguntas cortas de seguimiento.
${config.custom_instructions ? `\nInstrucciones extra:\n${config.custom_instructions}` : ""}
${contextArticles ? `\nGuías relevantes del sitio:\n${contextArticles}` : ""}`;

    const messagesPayload = [
      { role: "system", content: systemPrompt },
      ...(historyRows || []).map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
      { role: "user", content: userMessage },
    ];

    const oaRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: activeModel,
        temperature: Number(config.temperature ?? 0.35),
        max_tokens: 450,
        messages: messagesPayload,
      }),
    });

    const oaJson = await oaRes.json();
    const reply =
      oaJson?.choices?.[0]?.message?.content?.trim() ||
      "Puedo ayudarte a elegir entre Instax Mini, Polaroid o una impresora portátil para tu celular. ¿Qué formato de foto o presupuesto tienes en mente?";
    const promptTokens = Number(oaJson?.usage?.prompt_tokens || 0);
    const completionTokens = Number(oaJson?.usage?.completion_tokens || 0);
    const totalTokens = promptTokens + completionTokens;
    const costUsd = calculateCostUsd(activeModel, promptTokens, completionTokens);

    const suggestedOptions = [
      "¿Qué cartucho usa mi cámara?",
      "Instax Mini 12 vs Mini Evo",
      "Mejor impresora para celular",
    ];

    if (sessionId) {
      await supabase.from("fotobonita_chat_messages").insert([
        { session_id: sessionId, role: "user", content: userMessage },
        {
          session_id: sessionId,
          role: "assistant",
          content: reply,
          recommended_articles: matched,
          suggested_options: suggestedOptions,
          model: activeModel,
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          total_tokens: totalTokens,
          cost_usd: costUsd,
        },
      ]);
      await supabase
        .from("fotobonita_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: currentMsgCount + 2,
          prompt_tokens: Number(sessionRow?.prompt_tokens || 0) + promptTokens,
          completion_tokens: Number(sessionRow?.completion_tokens || 0) + completionTokens,
          total_tokens: Number(sessionRow?.total_tokens || 0) + totalTokens,
          estimated_cost_usd: Number(sessionRow?.estimated_cost_usd || 0) + costUsd,
          model_used: activeModel,
          recommended_articles: matched,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    if (totalTokens > 0) {
      await supabase.from("token_usage").insert({
        source: SOURCE_DOMAIN,
        content_type: "chat",
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        estimated_cost_usd: costUsd,
      });
    }

    return jsonResp({
      session_id: sessionId,
      reply,
      recommended_articles: matched,
      suggested_options: suggestedOptions,
      model: activeModel,
    });
  } catch (err) {
    return jsonResp({ error: String((err as Error).message || err) }, 500);
  }
});
