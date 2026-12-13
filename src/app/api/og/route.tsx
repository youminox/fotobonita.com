import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawTitle =
    searchParams.get("title") ||
    "FotoBonita — Cámaras Instantáneas Instax, Polaroid e Impresoras Móviles";
  const rawCat = searchParams.get("cat") || "Fotografía Instantánea";
  const rawBadge = searchParams.get("badge") || "Guía Técnica Verificada";

  const title = rawTitle.slice(0, 96);
  const cat = rawCat.replace(/-/g, " ").toUpperCase().slice(0, 32);
  const badge = rawBadge.slice(0, 36);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#faf7f2",
          padding: "48px 56px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          borderTop: "14px solid #d94e34",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "16px",
                backgroundColor: "#16181d",
                color: "#e89b3c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 800,
              }}
            >
              FB
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 800, color: "#16181d" }}>
                FotoBonita.com
              </span>
              <span style={{ fontSize: "16px", fontWeight: 600, color: "#646c7a" }}>
                Instax · Polaroid · Impresoras Portátiles · Cartuchos
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#16181d",
              color: "#faf7f2",
              padding: "10px 22px",
              borderRadius: "999px",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {cat}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#ffffff",
            border: "2px solid #e4dacb",
            borderRadius: "28px",
            padding: "40px 44px",
            boxShadow: "0 20px 44px -22px rgba(22,24,29,0.22)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "18px",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "999px",
                backgroundColor: "#d94e34",
              }}
            />
            <span
              style={{
                fontSize: "20px",
                fontWeight: 800,
                color: "#b83c25",
                letterSpacing: "0.03em",
              }}
            >
              {badge}
            </span>
          </div>

          <div
            style={{
              fontSize: title.length > 62 ? "44px" : "52px",
              fontWeight: 800,
              color: "#16181d",
              lineHeight: 1.14,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "20px",
            fontWeight: 700,
            color: "#3a404c",
          }}
        >
          <span>Medidas exactas en mm · Costo real por foto · Comparativas</span>
          <span style={{ color: "#1f7a5c" }}>fotobonita.com</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    }
  );
}
