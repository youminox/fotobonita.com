import Image from "next/image";
import Link from "next/link";
import type { ArticleDocument, ArticleIndexEntry, CategoryHub } from "@/lib/articles-server";
import { AUTHOR_TEAM, SITE_NAME, SITE_URL } from "@/lib/site";
import AmazonAffiliateBox from "./AmazonAffiliateBox";
import ArticleCard from "./ArticleCard";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import ReadingProgress from "./ReadingProgress";

export default function ArticleLayout({
  doc,
  category,
  related,
  categoryNames,
}: {
  doc: ArticleDocument;
  category: CategoryHub;
  related: ArticleIndexEntry[];
  categoryNames: Record<string, string>;
}) {
  const canonicalUrl = `${SITE_URL}${doc.path}`;
  const displayDate = doc.seoStatus === "vault" ? doc.releaseAt : doc.dateModified || doc.datePublished;
  const hasImage = Boolean(doc.image?.src);

  const articleLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: doc.title,
    description: doc.excerpt,
    inLanguage: "es",
    mainEntityOfPage: canonicalUrl,
    datePublished: doc.seoStatus === "vault" ? doc.releaseAt : doc.datePublished,
    dateModified: displayDate,
    author: {
      "@type": "Organization",
      name: AUTHOR_TEAM.name,
      url: `${SITE_URL}${AUTHOR_TEAM.aboutUrl}`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(hasImage && doc.image
      ? {
          image: [
            {
              "@type": "ImageObject",
              url: `${SITE_URL}${doc.image.src}`,
              width: doc.image.width || 1200,
              height: doc.image.height || 675,
            },
          ],
        }
      : {}),
  };

  const faqLd =
    doc.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: doc.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <>
      <ReadingProgress />
      <JsonLd data={articleLd} />
      {faqLd && <JsonLd data={faqLd} />}

      <article className="wrap py-8 sm:py-11">
        <Breadcrumbs
          items={[
            { name: "Inicio", href: "/" },
            { name: category.name, href: `/${category.slug}/` },
            { name: doc.title },
          ]}
        />

        {/* Cabecera dual: con imagen WebP verificada O editorial tipográfica limpia sin contenedores vacíos */}
        <header
          className={`rounded-3xl border border-[#e4dacb] bg-white p-6 sm:p-9 shadow-sm ${
            hasImage ? "grid gap-7 lg:grid-cols-12 items-center" : "max-w-4xl"
          }`}
        >
          <div className={hasImage ? "lg:col-span-7" : ""}>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-3.5">
              <Link
                href={`/${category.slug}/`}
                className="rounded-full bg-[#f2ebe0] px-3 py-1 text-[#16181d] hover:bg-[#e89b3c]/30 transition-colors"
              >
                {category.name}
              </Link>
              <span
                className={`rounded-full px-3 py-1 ${
                  doc.type === "transactional"
                    ? "bg-[#d94e34]/12 text-[#b83c25]"
                    : "bg-[#eaf5f0] text-[#1f7a5c]"
                }`}
              >
                {doc.type === "transactional" ? "Comparativa y Compra" : "Guía Técnica"}
              </span>
              <span className="text-[#646c7a] font-medium">
                {doc.readingMinutes} min · Actualizado {displayDate}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#16181d] leading-tight">
              {doc.title}
            </h1>

            <p className="mt-4 rounded-2xl border-l-4 border-[#d94e34] bg-[#faf7f2] p-4 text-sm sm:text-base text-[#3a404c] leading-relaxed">
              <strong className="text-[#16181d]">Veredicto rápido: </strong>
              {doc.quickAnswer}
            </p>
          </div>

          {hasImage && doc.image && (
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#e4dacb] bg-[#f2ebe0] p-2 shadow-sm">
                <Image
                  src={doc.image.src}
                  alt={doc.image.alt || doc.title}
                  width={doc.image.width || 1200}
                  height={doc.image.height || 675}
                  priority
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="aspect-[16/9] w-full rounded-xl object-cover"
                />
              </div>
            </div>
          )}
        </header>

        <div className="mt-9 grid gap-9 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 min-w-0">
            {doc.keyPoints.length > 0 && (
              <section className="mb-8 rounded-2xl border border-[#e4dacb] bg-white p-5 sm:p-6">
                <h2 className="text-base font-extrabold uppercase tracking-wider text-[#1f7a5c]">
                  Puntos Clave de Esta Guía
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3a404c]">
                  {doc.keyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-[#d94e34]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {doc.comparison && doc.comparison.rows.length > 0 && (
              <section className="mb-8 rounded-2xl border border-[#e4dacb] bg-white p-5 sm:p-6">
                <h2 className="text-lg font-extrabold text-[#16181d] mb-3">
                  Tabla Técnica Comparativa
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[#16181d] text-white">
                        {doc.comparison.columns.map((c, idx) => (
                          <th key={idx} className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {doc.comparison.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-t border-[#e4dacb] even:bg-[#faf7f2]/70">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={`px-3.5 py-2.5 ${cIdx === 0 ? "font-bold text-[#16181d]" : "text-[#3a404c]"}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {doc.products.length > 0 && (
              <AmazonAffiliateBox
                variant="inline"
                products={doc.products}
              />
            )}

            <div
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: doc.html }}
            />

            {doc.products.length > 0 && (
              <AmazonAffiliateBox
                variant="showcase"
                title={
                  doc.type === "transactional"
                    ? "Modelos y Packs Destacados en Amazon"
                    : "Equipos y Películas Compatibles Recomendados"
                }
                products={doc.products}
              />
            )}

            {doc.faqs.length > 0 && (
              <section className="my-10 rounded-2xl border border-[#e4dacb] bg-white p-5 sm:p-6">
                <h2 className="text-xl font-extrabold text-[#16181d] mb-4">
                  Preguntas Frecuentes
                </h2>
                <div className="space-y-3">
                  {doc.faqs.map((f, i) => (
                    <details
                      key={i}
                      open={i === 0}
                      className="rounded-xl border border-[#ebe3d6] bg-[#faf7f2]/70 p-4"
                    >
                      <summary className="cursor-pointer font-bold text-[#16181d] text-sm sm:text-base">
                        {f.q}
                      </summary>
                      <p className="mt-2.5 text-sm text-[#3a404c] leading-relaxed">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-10 rounded-2xl border border-[#e4dacb] bg-[#f2ebe0]/65 p-5 sm:p-6 flex flex-col sm:flex-row items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#16181d] text-lg font-extrabold text-[#e89b3c]">
                FB
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#16181d]">{AUTHOR_TEAM.name}</div>
                <div className="text-xs font-semibold text-[#1f7a5c]">{AUTHOR_TEAM.role}</div>
                <p className="mt-1.5 text-xs text-[#4b5563] leading-relaxed">{AUTHOR_TEAM.bio}</p>
                <Link
                  href={AUTHOR_TEAM.aboutUrl}
                  className="mt-2 inline-block text-xs font-bold text-[#d94e34] hover:underline"
                >
                  Conoce nuestra metodología de pruebas →
                </Link>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {doc.toc.length > 0 && (
              <div className="rounded-2xl border border-[#e4dacb] bg-white p-5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#646c7a] mb-3">
                  Índice del Artículo
                </h2>
                <ul className="space-y-2 text-sm">
                  {doc.toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="text-[#3a404c] hover:text-[#d94e34] transition-colors font-medium block leading-snug"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl bg-[#16181d] p-5 text-white">
              <div className="text-xs font-bold uppercase tracking-wider text-[#e89b3c]">
                Herramienta FotoBonita
              </div>
              <h3 className="mt-1.5 text-lg font-extrabold text-white">
                ¿Cuántos cartuchos necesitas?
              </h3>
              <p className="mt-1.5 text-xs text-[#cbd5e1] leading-relaxed">
                Calcula en segundos el costo real por foto y los packs exactos para tu boda, fiesta o viaje.
              </p>
              <Link
                href="/herramientas/calculadora-cartuchos-y-costo-foto/"
                className="btn-primary mt-4 w-full text-xs text-center"
              >
                Abrir Calculadora →
              </Link>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-[#e4dacb]">
            <h2 className="text-2xl font-extrabold text-[#16181d] mb-6">
              Guías Relacionadas Recomendadas
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ArticleCard
                  key={r.path}
                  article={r}
                  categoryName={categoryNames[r.category] || r.category}
                  showImage={Boolean(r.image?.src)}
                />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
