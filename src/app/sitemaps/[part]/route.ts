import { NextResponse } from "next/server";
import { getCategories, getPublishedArticles, getTodayIso } from "@/lib/articles-server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const PER_SITEMAP = 400;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET(
  _req: Request,
  context: { params: Promise<{ part: string }> }
) {
  const { part } = await context.params;
  const today = getTodayIso();
  const urls: { loc: string; lastmod: string; priority: string }[] = [];

  if (part === "pages.xml") {
    const staticPages = [
      { p: "/", pr: "1.0" },
      { p: "/herramientas/calculadora-cartuchos-y-costo-foto/", pr: "0.9" },
      { p: "/sobre-nosotros/", pr: "0.6" },
      { p: "/carlos-eden-lingan-borja/", pr: "0.7" },
      { p: "/hola-hablamos/", pr: "0.6" },
      { p: "/aviso-de-afiliados/", pr: "0.4" },
      { p: "/aviso-legal/", pr: "0.4" },
      { p: "/politica-de-privacidad/", pr: "0.4" },
      { p: "/politica-de-cookies/", pr: "0.4" },
      { p: "/terminos-y-condiciones/", pr: "0.4" },
    ];
    for (const sp of staticPages) {
      urls.push({ loc: `${SITE_URL}${sp.p}`, lastmod: today, priority: sp.pr });
    }
    for (const c of getCategories()) {
      urls.push({ loc: `${SITE_URL}/${c.slug}/`, lastmod: today, priority: c.legacyWp ? "0.6" : "0.85" });
    }
  } else {
    const m = part.match(/^articles-(\d+)\.xml$/);
    if (!m) return new NextResponse("Not Found", { status: 404 });
    const idx = Number(m[1]) - 1;
    const active = getPublishedArticles();
    const slice = active.slice(idx * PER_SITEMAP, (idx + 1) * PER_SITEMAP);
    if (!slice.length && idx > 0) return new NextResponse("Not Found", { status: 404 });
    for (const a of slice) {
      const lm = a.seoStatus === "vault" ? a.releaseAt : a.dateModified || a.releaseAt || today;
      urls.push({
        loc: `${SITE_URL}${a.path}`,
        lastmod: lm,
        priority: a.type === "transactional" ? "0.8" : "0.7",
      });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
