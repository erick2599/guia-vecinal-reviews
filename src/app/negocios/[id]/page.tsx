import type { Metadata } from 'next';
import { cache } from 'react';
import { supabase, Negocio } from '@/lib/supabase';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import RespuestaComercioForm from '@/components/RespuestaComercioForm';

interface Props {
  params: Promise<{ id: string }>;
}

// generateMetadata y la página comparten esta consulta dentro de la misma
// petición, así no se consulta Supabase dos veces.
const obtenerNegocio = cache(async (id: string): Promise<Negocio | null> => {
  const { data, error } = await supabase
    .from('negocios')
    .select('*')
    .eq('id', id)
    .single();

  return error || !data ? null : (data as Negocio);
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const negocio = await obtenerNegocio(id);

  if (!negocio) {
    return {
      title: 'Negocio no encontrado',
      robots: { index: false, follow: true },
    };
  }

  const descripcion = `${negocio.nombre}: reseñas y opiniones de la comunidad${
    negocio.direccion ? ` en ${negocio.direccion}` : ''
  }. ${negocio.descripcion}`.slice(0, 160);

  return {
    title: negocio.nombre,
    description: descripcion,
    alternates: { canonical: `/negocios/${negocio.id}` },
    openGraph: {
      url: `${SITE_URL}/negocios/${negocio.id}`,
      title: `${negocio.nombre} | ${SITE_NAME}`,
      description: descripcion,
      ...(negocio.imagen_prueba_url
        ? { images: [negocio.imagen_prueba_url] }
        : {}),
    },
  };
}

export default async function NegocioPage({ params }: Props) {
  const { id } = await params;

  // 1. Obtener la sesión del usuario actual desde el servidor de forma segura
  const supabaseServer = await getSupabaseServer();
  const { data: { user } } = await supabaseServer.auth.getUser();

  // 2. Leer los datos del negocio
  const negocio = await obtenerNegocio(id);

  if (!negocio) {
    notFound();
  }

  const datosEstructurados = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE_URL}/negocios/${negocio.id}`,
    name: negocio.nombre,
    description: negocio.descripcion,
    url: `${SITE_URL}/negocios/${negocio.id}`,
    ...(negocio.direccion
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: negocio.direccion,
          },
        }
      : {}),
    ...(negocio.imagen_prueba_url
      ? { image: negocio.imagen_prueba_url }
      : {}),
    ...(negocio.telefono_contacto
      ? { telephone: negocio.telefono_contacto }
      : {}),
    ...(negocio.horario ? { openingHours: negocio.horario } : {}),
  };

  // Verificar si el usuario autenticado es el propietario de este negocio asignado
  const esElDueno = user && user.id === negocio.dueno_id;

  return (
    <main className="mx-auto mt-6 max-w-2xl rounded-xl border border-gray-100 bg-white p-4 shadow-md sm:mt-10 sm:p-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(datosEstructurados).replace(/</g, '\\u003c'),
        }}
      />
      <Link href={`/categorias/${negocio.categoria}`} className="text-sm text-indigo-600 hover:underline mb-4 inline-block">
        ← Volver a {negocio.categoria}
      </Link>

      <h1 className="mb-2 break-words text-2xl font-bold text-gray-900 sm:text-3xl">{negocio.nombre}</h1>
      
      <div className="flex flex-wrap gap-2 items-center mb-6">
        <span className="bg-indigo-50 text-indigo-700 text-xs px-3 py-1 rounded-full font-semibold uppercase">
          {negocio.categoria}
        </span>
        {negocio.direccion && (
          <span className="text-sm text-gray-500 flex items-center">📍 {negocio.direccion}</span>
        )}
      </div>
      
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center mb-2">
          <span className="text-2xl font-bold text-amber-500">
            {'★'.repeat(negocio.calificacion)}{'☆'.repeat(5 - negocio.calificacion)}
          </span>
          <span className="text-gray-600 ml-2 font-medium">({negocio.calificacion}/5)</span>
        </div>
        <p className="break-words text-gray-700 italic leading-relaxed">"{negocio.descripcion}"</p>
      </div>

      {/* NUEVO: Mostrar la prueba adjunta si existe */}
  {negocio.imagen_prueba_url && (
  <div className="mt-4 border-t pt-4">
    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
      Evidencia adjunta por el usuario:
    </h4>
    <img 
      src={negocio.imagen_prueba_url} 
      alt="Evidencia adjunta" 
      className="h-auto max-h-64 w-auto max-w-full rounded-lg border border-gray-200 bg-gray-50 object-contain p-1"
    />
  </div>
)}


      {/* Control de Respuesta Oficial */}
      {esElDueno ? (
        // Si es el dueño, se le renderiza un bloque de edición directa (puedes estructurar un Server Action o API Route aquí)
        <div className="mt-6 p-5 bg-indigo-50 border border-indigo-100 rounded-xl">
          <h3 className="text-sm font-bold text-indigo-900 mb-2">🛠️ Administrar respuesta de tu establecimiento:</h3>
          <RespuestaComercioForm id={id} respuesta={negocio.respuesta_dueno ?? null} />
        </div>
      ) : negocio.respuesta_dueno ? (
        <div className="mt-6 p-5 bg-blue-50 border border-blue-100 rounded-xl">
          <h3 className="text-sm font-bold text-blue-900 mb-2">💬 Respuesta oficial del establecimiento:</h3>
          <p className="text-gray-700 text-sm leading-relaxed">{negocio.respuesta_dueno}</p>
        </div>
      ) : (
        <div className="mt-8 border-t pt-4 text-center">
          <p className="text-xs text-gray-400">
            ¿Eres el dueño de este negocio? <Link href="/login" className="text-indigo-600 font-semibold hover:underline">Inicia sesión aquí</Link> para responder a tus clientes de manera transparente.
          </p>
        </div>
      )}
    </main>
  );
}
