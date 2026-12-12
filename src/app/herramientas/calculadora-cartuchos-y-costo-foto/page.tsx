import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import InstantPhotoCalculator from "@/components/InstantPhotoCalculator";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Cartuchos y Costo por Foto Instantánea | ${SITE_NAME}`,
  description:
    "Calcula exactamente cuántos cartuchos de Instax Mini, Square, Wide, Polaroid i-Type, Kodak 4PASS o papel ZINK necesitas para tu boda, evento o viaje y su presupuesto real.",
  alternates: { canonical: `${SITE_URL}/herramientas/calculadora-cartuchos-y-costo-foto/` },
};

export default function CalculatorPage() {
  return (
    <div className="wrap py-9 sm:py-12">
      <Breadcrumbs
        items={[
          { name: "Inicio", href: "/" },
          { name: "Calculadora de Cartuchos y Costo por Foto" },
        ]}
      />
      <InstantPhotoCalculator />
    </div>
  );
}
