import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/** Un negocio puede tener muchas reseñas. */
export interface Negocio {
  id: number;
  created_at?: string;
  nombre: string;
  categoria: string;
  slug?: string | null;
  descripcion: string;
  direccion?: string | null;
  es_promocionado?: boolean | null;
  horario?: string | null;
  nombre_propietario?: string | null;
  telefono_contacto?: string | null;
  redes_sociales?: string | null;
  dueno_id?: string | null;
  calificacion_promedio?: number | null;
  total_resenas?: number | null;
  ultima_resena_at?: string | null;
  /** Columnas heredadas; se conservan solo para compatibilidad temporal. */
  calificacion?: number;
  imagen_prueba_url?: string | null;
  respuesta_dueno?: string | null;
}

/** Cada opinión publicada pertenece a un negocio. */
export interface Resena {
  id: number;
  negocio_id: number;
  created_at?: string;
  descripcion: string;
  calificacion: number;
  imagen_prueba_url?: string | null;
  respuesta_dueno?: string | null;
}
