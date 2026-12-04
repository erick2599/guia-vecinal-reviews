import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Definición del tipo de datos para TypeScript
export interface Negocio {
  id: number;
  created_at?: string;
  nombre: string;
  categoria: string;
  slug: string;
  descripcion: string;
  calificacion: number;
  direccion?: string | null;
  imagen_prueba_url?: string | null;
  es_promocionado?: boolean | null;
  horario?: string | null;
  nombre_propietario?: string | null;
  telefono_contacto?: string | null;
  redes_sociales?: string | null;
  dueno_id?: string | null;
  respuesta_dueno?: string | null;
}
