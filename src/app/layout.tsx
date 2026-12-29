import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import AdSenseRecovery from "@/components/AdSenseRecovery";
import ChatWidget from "@/components/ChatWidget";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { ADSENSE_CLIENT, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import AmazonClickTracker from "./AmazonClickTracker";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const DEFAULT_OG_URL = `${SITE_URL}/api/og/?title=${encodeURIComponent(
  "FotoBonita: Cámaras Instax, Polaroid e Impresoras Móviles"
)}&cat=${encodeURIComponent("Fotografía Instantánea")}&badge=${encodeURIComponent(
  "Comparativas y Guías Técnicas"
)}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: Cámaras Instax, Polaroid e Impresoras Móviles`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: `${SITE_NAME}: Cámaras Instax, Polaroid e Impresoras Móviles`,
    description: SITE_TAGLINE,
    images: [{ url: DEFAULT_OG_URL, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME}: Cámaras Instax, Polaroid e Impresoras Móviles`,
    description: SITE_TAGLINE,
    images: [DEFAULT_OG_URL],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${outfit.variable} ${inter.variable}`}>
      <head>
        <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        <AdSenseRecovery />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <ChatWidget />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
