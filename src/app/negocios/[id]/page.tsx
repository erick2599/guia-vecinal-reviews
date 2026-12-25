import type { Metadata } from 'next';
import { cache } from 'react';
import { supabase, Negocio, Resena } from '@/lib/supabase';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { SITE_BRAND, SITE_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';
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
    .maybeSingle();

  return error || !data ? null : (data as Negocio);
});

const obtenerResenas = cache(async (id: string): Promise<Resena[]> => {
  const { data, error } = await supabase
    .from('resenas')
    .select('id, negocio_id, created_at, descripcion, calificacion, imagen_prueba_url, respuesta_dueno')
    .eq('negocio_id', id)
    .order('created_at', { ascending: false });

  return error || !data ? [] : (data as Resena[]);
});

const formatoFecha = new Intl.DateTimeFormat('es-SV', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatearFecha(fecha?: string | null) {
  if (!fecha) return '';
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? '' : formatoFecha.format(valor);
}

function Estrellas({ valor }: { valor: number }) {
  const estrellas = Math.max(0, Math.min(5, Math.round(Number(valor) || 0)));
  return (
    <span className="text-2xl font-bold text-amber-500" aria-label={`${estrellas} de 5 estrellas`}>
      {'★'.repeat(estrellas)}
      <span className="text-gray-300">{'☆'.repeat(5 - estrellas)}</span>
    </span>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const negocio = await obtenerNegocio(id);

  if (!negocio) {
    return {
      title: 'Negocio no encontrado',
      robots: { index: false, follow: true },
    };
  }

  const resenas = await obtenerResenas(id);
  const total = Number(negocio.total_resenas ?? resenas.length);
  const promedio = Number(negocio.calificacion_promedio ?? 0).toFixed(1);
  const sufijo = total > 0 ? ` Calificación promedio: ${promedio}/5 con ${total} reseñas.` : '';

  const descripcion = `${negocio.nombre}: reseñas y opiniones de la comunidad en El Salvador${
    negocio.direccion ? ` — ${negocio.direccion}` : ''
  }. ${negocio.descripcion}${sufijo}`.slice(0, 160);

  return {
    title: negocio.nombre,
    description: descripcion,
    alternates: { canonical: `/negocios/${negocio.id}` },
    openGraph: {
      type: 'website',
      locale: 'es_SV',
      siteName: SITE_BRAND,
      url: `${SITE_URL}/negocios/${negocio.id}`,
      title: `${negocio.nombre} | ${SITE_NAME}`,
      description: descripcion,
      images: [negocio.imagen_prueba_url ?? SITE_IMAGE],
    },
  };
}

export default async function NegocioPage({ params }: Props) {
  const { id } = await params;

  // 1. Obtener la sesión del usuario actual desde el servidor de forma segura
  const supabaseServer = await getSupabaseServer();
  const { data: { user } } = await supabaseServer.auth.getUser();

  // 2. Leer el negocio y todas sus reseñas
  const negocio = await obtenerNegocio(id);

  if (!negocio) {
    notFound();
  }

  const resenas = await obtenerResenas(id);
  const total = Number(negocio.total_resenas ?? resenas.length);
  const promedio = Number(negocio.calificacion_promedio ?? 0);
  const esElDueno = Boolean(user && user.id === negocio.dueno_id);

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
            addressCountry: 'SV',
          },
        }
      : {}),
    ...(negocio.imagen_prueba_url ? { image: negocio.imagen_prueba_url } : {}),
    ...(negocio.telefono_contacto ? { telephone: negocio.telefono_contacto } : {}),
    ...(negocio.horario ? { openingHours: negocio.horario } : {}),
    ...(total > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: promedio.toFixed(1),
            reviewCount: total,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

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
        <div className="flex flex-wrap items-center gap-2">
          <Estrellas valor={promedio} />
          <span className="text-gray-700 font-semibold">{promedio.toFixed(1)}/5</span>
          <span className="text-sm text-gray-500">
            ({total} {total === 1 ? 'reseña' : 'reseñas'})
          </span>
        </div>
        {negocio.descripcion && (
          <p className="break-words text-gray-700 italic leading-relaxed mt-2">&ldquo;{negocio.descripcion}&rdquo;</p>
        )}
      </div>

      {negocio.es_promocionado && (
        <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-gray-700 space-y-1">
          <p className="font-bold text-indigo-900">🤝 Espacio de emprendedor local</p>
          {negocio.nombre_propietario && <p>Propietario: {negocio.nombre_propietario}</p>}
          {negocio.horario && <p>⏰ {negocio.horario}</p>}
          {negocio.telefono_contacto && <p>📞 {negocio.telefono_contacto}</p>}
          {negocio.redes_sociales && <p>📱 {negocio.redes_sociales}</p>}
        </div>
      )}

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold text-gray-900">
          Opiniones de la comunidad ({resenas.length})
        </h2>

        {resenas.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-5 text-center text-sm text-gray-500">
            Todavía no hay reseñas publicadas. Sé la primera persona en opinar.
          </p>
        ) : (
          <div className="space-y-4">
            {resenas.map((resena) => (
              <article key={resena.id} className="rounded-xl border border-gray-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-amber-500" aria-label={`${resena.calificacion} de 5 estrellas`}>
                    {'★'.repeat(resena.calificacion)}
                    <span className="text-gray-300">{'☆'.repeat(5 - resena.calificacion)}</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatearFecha(resena.created_at)}
                  </span>
                </div>

                <p className="mt-2 break-words text-sm leading-relaxed text-gray-700">
                  &ldquo;{resena.descripcion}&rdquo;
                </p>

                {resena.imagen_prueba_url && (
                  <div className="mt-3 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                    <img
                      src={resena.imagen_prueba_url}
                      alt={`Evidencia de ${negocio.nombre}`}
                      className="h-auto max-h-64 w-auto max-w-full rounded-lg object-contain p-1"
                    />
                  </div>
                )}

                {resena.respuesta_dueno?.trim() && (
                  <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                      💬 Respuesta oficial del comercio
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-gray-700">
                      {resena.respuesta_dueno}
                    </p>
                  </div>
                )}

                {esElDueno && (
                  <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50 p-3">
                    <p className="mb-2 text-xs font-bold text-indigo-900">
                      🛠️ Administrar respuesta de esta reseña
                    </p>
                    <RespuestaComercioForm
                      resenaId={resena.id}
                      respuesta={resena.respuesta_dueno ?? null}
                    />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 border-t pt-5 text-center">
        <Link
          href="/reportar"
          className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          ⭐ Agregar otra reseña
        </Link>
        {!esElDueno && (
          <p className="mt-3 text-xs text-gray-400">
            ¿Eres el dueño? <Link href="/login" className="font-semibold text-indigo-600 hover:underline">Inicia sesión</Link> para responder.
          </p>
        )}
      </div>
    </main>
  );
}
