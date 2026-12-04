import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Verifica tu negocio",
  description:
    "Solicita la verificación de tu comercio para responder de forma oficial a las reseñas de la Guía Comercial Vecinal.",
  alternates: { canonical: "/contacto" },
  openGraph: {
    url: `${SITE_URL}/contacto`,
    title: "Verifica tu negocio",
    description:
      "Solicita acceso al portal de comercios y responde a las opiniones de tus clientes.",
  },
};

export default function ContactoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
