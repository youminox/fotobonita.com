import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry } from "@/lib/articles-server";

export default function ArticleCard({
  article,
  categoryName,
  showImage = true,
}: {
  article: ArticleIndexEntry;
  categoryName?: string;
  showImage?: boolean;
}) {
  const hasImg = showImage && Boolean(article.image?.src);

  return (
    <Link
      href={article.path}
      className="polaroid-card group flex flex-col overflow-hidden p-3.5"
    >
      {hasImg && article.image && (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#f2ebe0] mb-3.5">
          <Image
            src={article.image.src}
            alt={article.image.alt || article.title}
            width={article.image.width || 1200}
            height={article.image.height || 675}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-[#f2ebe0] px-2.5 py-0.5 text-[#3a404c]">
              {categoryName || article.category}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 ${
                article.type === "transactional"
                  ? "bg-[#d94e34]/12 text-[#b83c25]"
                  : "bg-[#eaf5f0] text-[#1f7a5c]"
              }`}
            >
              {article.type === "transactional" ? "Comparativa" : "Guía práctica"}
            </span>
          </div>

          <h3 className="mt-2.5 text-base font-extrabold text-[#16181d] leading-snug group-hover:text-[#d94e34] transition-colors line-clamp-2">
            {article.title}
          </h3>
          <p className="mt-1.5 text-xs text-[#646c7a] leading-relaxed line-clamp-2">
            {article.excerpt}
          </p>
        </div>

        <div className="mt-3.5 pt-2.5 border-t border-[#f0e8dc] flex items-center justify-between text-[11px] font-semibold text-[#646c7a]">
          <span>{article.readingMinutes} min lectura</span>
          <span className="text-[#d94e34] font-bold group-hover:translate-x-0.5 transition-transform">
            Leer guía →
          </span>
        </div>
      </div>
    </Link>
  );
}
