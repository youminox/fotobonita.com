import { NextResponse, type NextRequest } from "next/server";
import wpIdMapRaw from "../data/wp-id-map.json";
import pruned410Raw from "../data/pruned-410.json";

type IdEntry = { status: 301; target: string } | { status: 410 };
const idMap = wpIdMapRaw as Record<string, IdEntry>;
const prunedSet = new Set<string>(pruned410Raw as string[]);

const WP_CAT_ID_MAP: Record<string, string> = {
  "1": "/",
  "2": "/accesorios/",
  "3": "/curiosidades/",
  "4": "/inspiracion/",
  "5": "/camaras-instax/",
  "6": "/problemas-y-soluciones/",
  "7": "/camaras-polaroid/",
  "8": "/trucos/",
};

const HTML_410 = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 Contenido retirado | FotoBonita</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;background:#FAF7F2;color:#16181D;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
    .card{max-width:560px;background:#fff;border:1px solid #E7DFD3;border-radius:20px;padding:36px;box-shadow:0 20px 50px -24px rgba(22,24,29,.18)}
    .badge{display:inline-block;background:#D94E34;color:#fff;font-weight:800;font-size:12px;padding:4px 12px;border-radius:999px;letter-spacing:.06em;text-transform:uppercase}
    h1{margin:14px 0 10px;font-size:28px;line-height:1.15}
    p{color:#4B5563;line-height:1.65}
    .links{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
    a{background:#16181D;color:#FAF7F2;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:999px;font-size:14px}
    a.sec{background:#F3ECE1;color:#16181D}
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">HTTP 410 Gone</span>
    <h1>Este artículo antiguo fue retirado</h1>
    <p>Hemos depurado el archivo histórico de FotoBonita para mantener únicamente guías verificadas y comparativas técnicas sobre fotografía instantánea, cámaras Instax y Polaroid, películas e impresoras portátiles.</p>
    <div class="links">
      <a href="/">Ir a FotoBonita</a>
      <a class="sec" href="/camaras-instax/">Cámaras Instax</a>
      <a class="sec" href="/peliculas-y-papel/">Películas y Cartuchos</a>
    </div>
  </main>
</body>
</html>`;

function gone410() {
  return new NextResponse(HTML_410, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Parámetros heredados de WordPress (?p=, ?page_id=, ?attachment_id=, ?cat=)
  if (pathname === "/") {
    const wpId =
      searchParams.get("p") ||
      searchParams.get("page_id") ||
      searchParams.get("attachment_id");
    if (wpId !== null) {
      const entry = idMap[wpId];
      if (!entry) return NextResponse.redirect(new URL("/", request.url), 301);
      if (entry.status === 410) return gone410();
      return NextResponse.redirect(new URL(entry.target, request.url), 301);
    }
    const catId = searchParams.get("cat");
    if (catId !== null) {
      const target = WP_CAT_ID_MAP[catId] || "/";
      return NextResponse.redirect(new URL(target, request.url), 301);
    }
  }

  // 2. Bajas definitivas SEO (410 Gone) de contenido fuera de nicho y clones vacíos
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (prunedSet.has(normalized)) {
    return gone410();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api/|img/|favicon.ico|icon.svg|ads.txt|robots.txt|sitemap).*)",
  ],
};
