import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export interface Crumb {
  name: string;
  href?: string;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      ...(c.href ? { item: `${SITE_URL}${c.href}` } : {}),
    })),
  };

  return (
    <>
      <JsonLd data={ld} />
      <nav aria-label="Migas de pan" className="mb-5 text-xs sm:text-sm text-[#646c7a]">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((c, idx) => {
            const last = idx === items.length - 1;
            return (
              <li key={`${c.name}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && <span aria-hidden="true" className="opacity-50">/</span>}
                {c.href && !last ? (
                  <Link href={c.href} className="hover:text-[#d94e34] transition-colors font-medium">
                    {c.name}
                  </Link>
                ) : (
                  <span className="text-[#16181d] font-semibold line-clamp-1">{c.name}</span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
