/**
 * Dirección pública canónica del sitio.
 *
 * Se usa en metadata, sitemap y datos estructurados. El dominio sin `www`
 * redirige con 308 a esta versión, así que aquí siempre va `www`. Se fija
 * como constante para que ninguna variable de entorno pueda filtrar otra
 * URL a canonical, OpenGraph o al sitemap.
 */
export const SITE_URL = "https://www.guiacomercialcomunitaria.com";

export const SITE_NAME = "Guía Comercial Comunitaria";
export const SITE_SHORT_NAME = "GuíaVecinal";
export const SITE_TITLE =
  "GuíaVecinal | Guía Comercial Comunitaria en El Salvador";

export const SITE_BRAND = `${SITE_SHORT_NAME} — ${SITE_NAME}`;
export const SITE_IMAGE = "/icons/icon-512.png";

export const SITE_DESCRIPTION =
  "GuíaVecinal — Guía Comercial Comunitaria te ayuda a descubrir, calificar y apoyar pequeños negocios y comercios locales en El Salvador. Encuentra reseñas, opiniones y direcciones de la comunidad.";

// Correo de contacto para la política de privacidad y solicitudes de borrado.
export const CONTACTO_EMAIL = "erick2599@gmail.com";

export function urlAbsoluta(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
