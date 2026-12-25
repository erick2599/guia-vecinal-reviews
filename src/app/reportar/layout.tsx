import type { Metadata } from "next";
import { SITE_BRAND, SITE_IMAGE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Publicar una reseña o registrar tu negocio",
  description:
    "Comparte tu experiencia con un negocio local en El Salvador o registra tu comercio en GuíaVecinal. Puedes adjuntar una fotografía como evidencia.",
  alternates: { canonical: "/reportar" },
  openGraph: {
    type: "website",
    locale: "es_SV",
    siteName: SITE_BRAND,
    url: `${SITE_URL}/reportar`,
    title: "Publicar una reseña o registrar tu negocio",
    description:
      "Califica un negocio local o registra tu comercio con fotografía, horario y datos de contacto.",
    images: [SITE_IMAGE],
  },
};

export default function ReportarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
