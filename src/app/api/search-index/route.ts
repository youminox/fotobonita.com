import { NextResponse } from "next/server";
import { getActiveSearchCatalog } from "@/lib/articles-server";

export const revalidate = 86400;

export function GET() {
  const items = getActiveSearchCatalog(2000);
  return NextResponse.json(items, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
