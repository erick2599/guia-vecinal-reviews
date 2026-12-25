import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_SHORT_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE_SHORT_NAME} — ${SITE_NAME}`,
    short_name: SITE_SHORT_NAME,
    description:
      "GuíaVecinal (Guía Comercial Comunitaria): descubre, califica y apoya pequeños negocios y comercios locales en El Salvador. Funciona incluso sin conexión.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#f9fafb",
    theme_color: "#4f46e5",
    lang: "es-SV",
    dir: "ltr",
    categories: ["shopping", "business", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Escribir una reseña",
        short_name: "Reseñar",
        description: "Publica tu experiencia o registra tu negocio",
        url: "/reportar",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Buscar negocios",
        short_name: "Buscar",
        description: "Explora los negocios de tu barrio",
        url: "/",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
