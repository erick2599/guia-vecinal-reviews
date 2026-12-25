import type { Metadata } from "next";
import { SITE_BRAND, SITE_IMAGE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Portal de comercios",
  description:
    "Ingresa al portal de comercios de GuíaVecinal (Guía Comercial Comunitaria) para responder a las reseñas de tus clientes.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    locale: "es_SV",
    siteName: SITE_BRAND,
    url: `${SITE_URL}/login`,
    title: "Portal de comercios",
    description: "Acceso para comercios verificados.",
    images: [SITE_IMAGE],
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
