/**
 * Dirección pública canónica del sitio.
 *
 * Se usa en metadata, sitemap y datos estructurados. El dominio sin `www`
 * redirige con 308 a esta versión, así que aquí siempre va `www`.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://www.guiacomercialcomunitaria.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Guía Comercial Vecinal";
export const SITE_SHORT_NAME = "GuíaVecinal";

export const SITE_DESCRIPTION =
  "Califica y descubre los pequeños negocios de nuestra ciudad de forma transparente. Encuentra reseñas, opiniones y comercios locales.";

// Correo de contacto para la política de privacidad y solicitudes de borrado.
export const CONTACTO_EMAIL = "erick2599@gmail.com";

export function urlAbsoluta(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
