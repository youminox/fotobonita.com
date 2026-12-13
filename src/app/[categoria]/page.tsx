import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import {
  getCategories,
  getCategory,
  getPublishedByCategory,
} from "@/lib/articles-server";
import { PAGE_SIZE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function generateStaticParams() {
  return getCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const hub = getCategory(categoria);
  if (!hub) return {};
  const url = `${SITE_URL}/${hub.slug}/`;
  const ogImg = `${SITE_URL}/api/og/?title=${encodeURIComponent(
    `${hub.name} — Guías y Comparativas`
  )}&cat=${encodeURIComponent(hub.shortName)}&badge=${encodeURIComponent("Hub Especializado")}`;
  return {
    title: `${hub.name} — Guías y Comparativas | ${SITE_NAME}`,
    description: hub.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      locale: "es_ES",
      title: `${hub.name} | ${SITE_NAME}`,
      description: hub.description,
      images: [{ url: ogImg, width: 1200, height: 630, alt: hub.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${hub.name} | ${SITE_NAME}`,
      description: hub.description,
      images: [ogImg],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const hub = getCategory(categoria);
  if (!hub) notFound();

  const items = getPublishedByCategory(hub.slug);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const slice = items.slice(0, PAGE_SIZE);

  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: hub.name,
    numberOfItems: items.length,
    itemListElement: slice.map((a, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: a.title,
      url: `${SITE_URL}${a.path}`,
    })),
  };

  return (
    <div className="wrap py-9 sm:py-12">
      <JsonLd data={listLd} />
      <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: hub.name }]} />

      <header className="rounded-3xl border border-[#e4dacb] bg-white p-6 sm:p-9 mb-9">
        <span className="inline-block rounded-full bg-[#f2ebe0] px-3 py-1 text-xs font-extrabold text-[#b83c25]">
          {items.length} artículos activos
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#16181d]">{hub.name}</h1>
        <p className="mt-2.5 max-w-3xl text-sm sm:text-base text-[#4b5563] leading-relaxed">
          {hub.description}
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {slice.map((a) => (
          <ArticleCard
            key={a.path}
            article={a}
            categoryName={hub.shortName}
            showImage={Boolean(a.image?.src)}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Paginación de categoría" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-[#16181d] px-4 py-2 text-xs font-bold text-white">
            Página 1 de {totalPages}
          </span>
          {Array.from({ length: totalPages - 1 }, (_, i) => i + 2).map((p) => (
            <Link
              key={p}
              href={`/${hub.slug}/page/${p}/`}
              className="rounded-full border border-[#e4dacb] bg-white px-4 py-2 text-xs font-bold text-[#16181d] hover:border-[#d94e34]"
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
