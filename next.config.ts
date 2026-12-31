import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

type RedirectRule = { source: string; destination: string; reason?: string };
const root = process.cwd();
const readJson = <T,>(rel: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, rel), "utf8")) as T;
  } catch {
    return fallback;
  }
};

const wpRedirects = readJson<RedirectRule[]>("data/redirects.json", []);

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/*": ["./content/**/*", "./data/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [400, 640, 828, 1080, 1200],
    imageSizes: [96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: "https", hostname: "m.media-amazon.com" },
      { protocol: "https", hostname: "images-na.ssl-images-amazon.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/img/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  async redirects() {
    const esc = (s: string) => s.replace(/[():*+?!{}]/g, (c) => "\\" + c);
    const toNext = (r: RedirectRule) => ({
      source: esc(r.source),
      destination: r.destination,
      statusCode: 301 as const,
    });

    return [
      ...wpRedirects.map(toNext),
      // Compatibilidad con rutas de categoría heredadas de WordPress (/category/:slug/ -> /:slug/)
      { source: "/category/:slug/page/:num/", destination: "/:slug/", statusCode: 301 },
      { source: "/category/:slug/page/:num", destination: "/:slug/", statusCode: 301 },
      { source: "/category/:slug/feed/", destination: "/:slug/", statusCode: 301 },
      { source: "/category/:slug/", destination: "/:slug/", statusCode: 301 },
      { source: "/category/:slug", destination: "/:slug/", statusCode: 301 },
      { source: "/:slug/page/1/", destination: "/:slug/", statusCode: 301 },
      // Autor, etiquetas y archivos técnicos heredados de WordPress
      { source: "/author/:slug*", destination: "/sobre-nosotros/", statusCode: 301 },
      { source: "/tag/:slug*", destination: "/", statusCode: 301 },
      { source: "/page/:num/", destination: "/", statusCode: 301 },
      { source: "/wp-admin/:path*", destination: "/", statusCode: 301 },
      { source: "/wp-login.php", destination: "/", statusCode: 301 },
      { source: "/xmlrpc.php", destination: "/", statusCode: 301 },
      { source: "/wp-json/:path*", destination: "/", statusCode: 301 },
      { source: "/wp-sitemap.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/wp-sitemap-:rest.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/sitemap_index.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/feed/", destination: "/", statusCode: 301 },
      { source: "/comments/feed/", destination: "/", statusCode: 301 },
      { source: "/:cat/:slug/feed/", destination: "/:cat/:slug/", statusCode: 301 },
      { source: "/:cat/:slug/attachment/:name/", destination: "/:cat/:slug/", statusCode: 301 },
      { source: "/:cat/:slug/amp/", destination: "/:cat/:slug/", statusCode: 301 },
      { source: "/wp-content/:path*", destination: "/", statusCode: 301 },
      { source: "/wp-includes/:path*", destination: "/", statusCode: 301 },
    ];
  },
};

export default nextConfig;
