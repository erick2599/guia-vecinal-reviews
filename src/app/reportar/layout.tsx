import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Publicar una reseña o registrar tu negocio",
  description:
    "Comparte tu experiencia con un negocio local o registra tu comercio en la Guía Comercial Vecinal. Puedes adjuntar una fotografía como evidencia.",
  alternates: { canonical: "/reportar" },
  openGraph: {
    url: `${SITE_URL}/reportar`,
    title: "Publicar una reseña o registrar tu negocio",
    description:
      "Califica un negocio local o registra tu comercio con fotografía, horario y datos de contacto.",
  },
};

export default function ReportarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
