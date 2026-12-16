/**
 * Normaliza nombres y direcciones para compararlos sin importar mayúsculas,
 * acentos ni signos de puntuación. Debe mantenerse sincronizado con
 * `public.normalizar_texto` en Supabase.
 */
export function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
