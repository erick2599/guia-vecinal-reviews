import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Portal de comercios",
  description:
    "Ingresa al portal de comercios de la Guía Comercial Vecinal para responder a las reseñas de tus clientes.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
  openGraph: {
    url: `${SITE_URL}/login`,
    title: "Portal de comercios",
    description: "Acceso para comercios verificados.",
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
