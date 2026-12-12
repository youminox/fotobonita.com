import { NextResponse } from "next/server";
import { getPublishedArticles, getTodayIso } from "@/lib/articles-server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const PER_SITEMAP = 400;

export function GET() {
  const articles = getPublishedArticles();
  const chunks = Math.max(1, Math.ceil(articles.length / PER_SITEMAP));
  const lastmod = getTodayIso();

  const maps = [
    `${SITE_URL}/sitemaps/pages.xml`,
    ...Array.from({ length: chunks }, (_, i) => `${SITE_URL}/sitemaps/articles-${i + 1}.xml`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${maps.map((loc) => `  <sitemap><loc>${loc}</loc><lastmod>${lastmod}</lastmod></sitemap>`).join("\n")}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
