import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { CATEGORIAS } from "@/lib/categorias";
import { urlAbsoluta } from "@/lib/site";

// El sitemap se refresca cada hora: las reseñas nuevas aparecen sin esperar
// a un nuevo despliegue.
export const revalidate = 3600;

interface NegocioSitemap {
  id: number;
  categoria: string;
  created_at: string;
  ultima_resena_at?: string | null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paginasPrincipales: MetadataRoute.Sitemap = [
    {
      url: urlAbsoluta("/"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: urlAbsoluta("/resenas"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: urlAbsoluta("/reportar"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: urlAbsoluta("/contacto"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: urlAbsoluta("/privacidad"),
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: urlAbsoluta("/eliminar-datos"),
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  let negocios: NegocioSitemap[] = [];

  try {
    const { data } = await supabase
      .from("negocios")
      .select("id, categoria, created_at, ultima_resena_at")
      .order("created_at", { ascending: false });

    negocios = (data ?? []) as NegocioSitemap[];
  } catch {
    // Si la base de datos no responde, el sitemap sigue publicando las
    // páginas principales en lugar de devolver un error.
  }

  // Última reseña registrada por rubro, para indicar a Google cuándo cambió.
  const fechasCategorias = new Map<string, string>();
  for (const negocio of negocios) {
    const fecha = negocio.ultima_resena_at ?? negocio.created_at;
    const fechaActual = fechasCategorias.get(negocio.categoria);
    if (!fechaActual || fecha > fechaActual) {
      fechasCategorias.set(negocio.categoria, fecha);
    }
  }

  // Se publican los 12 rubros aunque todavía no tengan reseñas: así Google
  // descubre las páginas y puede indexarlas cuando llegue contenido nuevo.
  const paginasCategorias: MetadataRoute.Sitemap = Object.keys(CATEGORIAS).map(
    (categoria) => {
      const fecha = fechasCategorias.get(categoria);
      return {
        url: urlAbsoluta(`/categorias/${categoria}`),
        ...(fecha ? { lastModified: new Date(fecha) } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      };
    }
  );

  const paginasNegocios: MetadataRoute.Sitemap = negocios.map((negocio) => ({
    url: urlAbsoluta(`/negocios/${negocio.id}`),
    lastModified: new Date(negocio.ultima_resena_at ?? negocio.created_at),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...paginasPrincipales, ...paginasCategorias, ...paginasNegocios];
}
