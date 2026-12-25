import type { Metadata } from 'next';
import { supabase, Negocio } from '@/lib/supabase';
import { CATEGORIAS, infoCategoria } from '@/lib/categorias';
import { SITE_BRAND, SITE_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const info = CATEGORIAS[slug];

  if (!info) {
    return {
      title: 'Categoría no encontrada',
      robots: { index: false, follow: true },
    };
  }

  const descripcion = `Reseñas, opiniones y datos de contacto de ${info.nombre.toLowerCase()} en El Salvador. Descubre qué dicen los vecinos en GuíaVecinal antes de visitar.`;

  return {
    title: info.nombre,
    description: descripcion,
    alternates: { canonical: `/categorias/${slug}` },
    openGraph: {
      type: 'website',
      locale: 'es_SV',
      siteName: SITE_BRAND,
      url: `${SITE_URL}/categorias/${slug}`,
      title: `${info.nombre} | ${SITE_NAME}`,
      description: descripcion,
      images: [SITE_IMAGE],
    },
  };
}

function Estrellas({ valor }: { valor: number }) {
  const estrellas = Math.max(0, Math.min(5, Math.round(Number(valor) || 0)));
  return (
    <span className="text-amber-500" aria-label={`${estrellas} de 5 estrellas`}>
      {'★'.repeat(estrellas)}
      <span className="text-gray-300">{'☆'.repeat(5 - estrellas)}</span>
    </span>
  );
}

export default async function CategoriaPage({ params }: Props) {
  const { slug } = await params;

  if (!CATEGORIAS[slug]) {
    notFound();
  }

  // Cada comercio aparece una sola vez, con su promedio acumulado.
  const { data: negocios, error } = await supabase
    .from('negocios')
    .select('id, nombre, categoria, descripcion, direccion, calificacion_promedio, total_resenas, ultima_resena_at')
    .eq('categoria', slug)
    .order('calificacion_promedio', { ascending: false });

  if (error || !negocios) {
    notFound();
  }

  const info = infoCategoria(slug);
  const datosEstructurados = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${info.nombre} | ${SITE_NAME}`,
    description: `Reseñas y opiniones de ${info.nombre.toLowerCase()} en El Salvador.`,
    url: `${SITE_URL}/categorias/${slug}`,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(negocios.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: negocios.length,
            itemListElement: negocios.map((negocio: Negocio, indice: number) => ({
              '@type': 'ListItem',
              position: indice + 1,
              url: `${SITE_URL}/negocios/${negocio.id}`,
              name: negocio.nombre,
            })),
          },
        }
      : {}),
  };

  return (
    <main className="mx-auto mt-6 max-w-4xl p-4 sm:mt-10 sm:p-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(datosEstructurados).replace(/</g, '\\u003c'),
        }}
      />
      <h1 className="mb-6 break-words text-2xl font-bold text-gray-800 dark:text-gray-100 sm:text-3xl">
        <span aria-hidden="true">{info.icono}</span>{' '}
        {info.nombre}
      </h1>

      {negocios.length === 0 ? (
        <p className="text-gray-500 text-lg">No hay negocios registrados en esta categoría aún.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {negocios.map((n: Negocio) => (
            <div key={n.id} className="border rounded-lg p-4 shadow-sm bg-white hover:shadow-md transition-shadow">
              <h2 className="text-xl font-semibold mb-1 text-gray-900">{n.nombre}</h2>
              
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Estrellas valor={n.calificacion_promedio ?? 0} />
                <span className="text-xs font-semibold text-gray-500">
                  {(Number(n.calificacion_promedio) || 0).toFixed(1)} · {n.total_resenas ?? 0}{' '}
                  {(n.total_resenas ?? 0) === 1 ? 'reseña' : 'reseñas'}
                </span>
              </div>

              <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                {n.descripcion}
              </p>

              {/* Enlace dinámico hacia el perfil único del negocio */}
              <Link 
                href={`/negocios/${n.id}`}
                className="text-blue-600 font-medium hover:underline text-sm"
              >
                Ver opiniones e información →
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
