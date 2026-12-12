import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getCategory, getPublishedByCategory } from "@/lib/articles-server";
import { PAGE_SIZE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; num: string }>;
}): Promise<Metadata> {
  const { categoria, num } = await params;
  const hub = getCategory(categoria);
  const page = Number(num);
  if (!hub || !Number.isInteger(page) || page < 2) return {};
  return {
    title: `${hub.name} — Página ${page} | ${SITE_NAME}`,
    description: `${hub.description} Página ${page} del archivo.`,
    alternates: { canonical: `${SITE_URL}/${hub.slug}/page/${page}/` },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ categoria: string; num: string }>;
}) {
  const { categoria, num } = await params;
  const hub = getCategory(categoria);
  if (!hub) notFound();

  const page = Number(num);
  if (!Number.isInteger(page) || page < 1) notFound();
  if (page === 1) redirect(`/${hub.slug}/`);

  const items = getPublishedByCategory(hub.slug);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  if (page > totalPages) notFound();

  const start = (page - 1) * PAGE_SIZE;
  const slice = items.slice(start, start + PAGE_SIZE);

  return (
    <div className="wrap py-9 sm:py-12">
      <Breadcrumbs
        items={[
          { name: "Inicio", href: "/" },
          { name: hub.name, href: `/${hub.slug}/` },
          { name: `Página ${page}` },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#16181d]">
          {hub.name} — Página {page}
        </h1>
        <p className="mt-1.5 text-sm text-[#646c7a]">
          Mostrando {start + 1}–{Math.min(start + PAGE_SIZE, items.length)} de {items.length} artículos activos.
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

      <nav aria-label="Paginación" className="mt-10 flex flex-wrap items-center justify-center gap-2">
        <Link
          href={page === 2 ? `/${hub.slug}/` : `/${hub.slug}/page/${page - 1}/`}
          className="rounded-full border border-[#e4dacb] bg-white px-4 py-2 text-xs font-bold text-[#16181d] hover:border-[#d94e34]"
        >
          ← Anterior
        </Link>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <Link
            key={p}
            href={p === 1 ? `/${hub.slug}/` : `/${hub.slug}/page/${p}/`}
            className={`rounded-full px-4 py-2 text-xs font-bold ${
              p === page
                ? "bg-[#16181d] text-white"
                : "border border-[#e4dacb] bg-white text-[#16181d] hover:border-[#d94e34]"
            }`}
          >
            {p}
          </Link>
        ))}
        {page < totalPages && (
          <Link
            href={`/${hub.slug}/page/${page + 1}/`}
            className="rounded-full border border-[#e4dacb] bg-white px-4 py-2 text-xs font-bold text-[#16181d] hover:border-[#d94e34]"
          >
            Siguiente →
          </Link>
        )}
      </nav>
    </div>
  );
}
