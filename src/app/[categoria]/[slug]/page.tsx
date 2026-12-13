import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getAllIndexRaw,
  getArticleDoc,
  getCategories,
  getCategory,
  getRelatedArticles,
  isArticlePublished,
} from "@/lib/articles-server";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return getAllIndexRaw()
    .filter((a) => isArticlePublished(a))
    .map((a) => ({
      categoria: a.category,
      slug: a.slug,
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  const doc = getArticleDoc(categoria, slug);
  if (!doc) return {};

  const url = `${SITE_URL}${doc.path}`;
  const published = isArticlePublished(doc);
  const ogImageUrl = doc.image?.src
    ? `${SITE_URL}${doc.image.src}`
    : `${SITE_URL}/api/og/?title=${encodeURIComponent(doc.title)}&cat=${encodeURIComponent(
        doc.category
      )}&badge=${encodeURIComponent(
        doc.type === "transactional" ? "Comparativa Técnica" : "Guía Práctica"
      )}`;

  return {
    title: { absolute: doc.seoTitle || doc.title },
    description: doc.excerpt,
    alternates: { canonical: url },
    robots: published ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      locale: "es_ES",
      title: doc.seoTitle || doc.title,
      description: doc.excerpt,
      publishedTime: doc.seoStatus === "vault" ? doc.releaseAt : doc.datePublished,
      modifiedTime: doc.seoStatus === "vault" ? doc.releaseAt : doc.dateModified,
      images: [
        {
          url: ogImageUrl,
          width: doc.image?.width || 1200,
          height: doc.image?.height || 630,
          alt: doc.image?.alt || doc.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: doc.seoTitle || doc.title,
      description: doc.excerpt,
      images: [ogImageUrl],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const doc = getArticleDoc(categoria, slug);
  const category = getCategory(categoria);
  if (!doc || !category) notFound();

  const related = getRelatedArticles(doc.path, 6);
  const categoryNames = Object.fromEntries(getCategories().map((c) => [c.slug, c.shortName]));

  return (
    <ArticleLayout
      doc={doc}
      category={category}
      related={related}
      categoryNames={categoryNames}
    />
  );
}
