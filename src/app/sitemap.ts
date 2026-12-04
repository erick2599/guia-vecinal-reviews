import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { urlAbsoluta } from "@/lib/site";

// El sitemap se refresca cada hora: las reseñas nuevas aparecen sin esperar
// a un nuevo despliegue.
export const revalidate = 3600;

interface NegocioSitemap {
  id: number;
  categoria: string;
  created_at: string;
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
  ];

  let negocios: NegocioSitemap[] = [];

  try {
    const { data } = await supabase
      .from("negocios")
      .select("id, categoria, created_at")
      .order("created_at", { ascending: false });

    negocios = (data ?? []) as NegocioSitemap[];
  } catch {
    // Si la base de datos no responde, el sitemap sigue publicando las
    // páginas principales en lugar de devolver un error.
  }

  const categorias = new Map<string, string>();
  for (const negocio of negocios) {
    const fechaActual = categorias.get(negocio.categoria);
    if (!fechaActual || negocio.created_at > fechaActual) {
      categorias.set(negocio.categoria, negocio.created_at);
    }
  }

  const paginasCategorias: MetadataRoute.Sitemap = [...categorias.entries()].map(
    ([categoria, fecha]) => ({
      url: urlAbsoluta(`/categorias/${categoria}`),
      lastModified: new Date(fecha),
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  const paginasNegocios: MetadataRoute.Sitemap = negocios.map((negocio) => ({
    url: urlAbsoluta(`/negocios/${negocio.id}`),
    lastModified: new Date(negocio.created_at),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...paginasPrincipales, ...paginasCategorias, ...paginasNegocios];
}
