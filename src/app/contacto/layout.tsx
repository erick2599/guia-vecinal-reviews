import type { Metadata } from "next";
import { SITE_BRAND, SITE_IMAGE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Verifica tu negocio",
  description:
    "Solicita la verificación de tu comercio para responder de forma oficial a las reseñas de GuíaVecinal (Guía Comercial Comunitaria).",
  alternates: { canonical: "/contacto" },
  openGraph: {
    type: "website",
    locale: "es_SV",
    siteName: SITE_BRAND,
    url: `${SITE_URL}/contacto`,
    title: "Verifica tu negocio",
    description:
      "Solicita acceso al portal de comercios y responde a las opiniones de tus clientes.",
    images: [SITE_IMAGE],
  },
};

export default function ContactoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
