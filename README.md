# FotoBonita.com

Plataforma Next.js 16 (App Router) de fotografía instantánea, cámaras Fujifilm Instax y Polaroid, películas e impresoras fotográficas portátiles, desplegada en Vercel con bóveda ISR (`revalidate = 86400`).

## Arquitectura y Contenido

- **Migración depurada de WordPress:** `129` artículos conservados/fusionados en `content/wp/`, `353` redirecciones `301` de un solo salto (`next.config.ts`) y `323` bajas `410 Gone` + soporte `?p=` (`src/proxy.ts`).
- **Artículos nuevos SEO:** `1,600` artículos en `content/new/` (`800` transaccionales + `800` informativos) + `20` fotografías `.webp < 100 KB` en `public/img/articulos/`.
- **Bóveda ISR ($0 USD, sin cron jobs):** `20%` inicial (`320` nuevos + `129` WP) indexable desde el Día 1 y liberación diaria progresiva del `80%` restante (`~10%` mensual) controlada por fecha `releaseAt` en capa `server-only`.
- **Monetización y Chat:** Google AdSense (`ca-pub-1070738569472471`, `public/ads.txt`), Amazon Afiliados geolocalizado (`charlielingan-21` España / `charlielingan-20` USA-Latam) y chat asesor en español conectado a Supabase (`fotobonita-chat`).

## Sitemaps XML

- Índice principal (recomendado para Google Search Console): `https://fotobonita.com/sitemap-index.xml`
- Alias directo (`200 OK`): `https://fotobonita.com/sitemap.xml`

## Comandos Útiles

```bash
npm run build                        # Reconstruye data/articles-index.json y compila Next.js
node scripts/manage_vault.mjs status # Estado de la bóveda ISR y próximos lanzamientos
node scripts/validate-articles.mjs   # Valida los 1,729 artículos y el tope de 20 imágenes
node scripts/verify-wp-migration.mjs --serve # Comprueba 200/301/410, ads.txt y sitemaps
```
