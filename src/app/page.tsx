import type { Metadata } from 'next';
import { supabase, type Negocio } from '@/lib/supabase';
import Link from 'next/link';
import BuscadorNegocios from '@/components/BuscadorNegocios';
import VitrinaEmprendedores from '@/components/VitrinaEmprendedores';
import ActividadReciente, {
  type NegocioReciente,
  type ResenaReciente,
} from '@/components/ActividadReciente';
import OfflinePrefetch from '@/components/OfflinePrefetch';
import {
  SITE_BRAND,
  SITE_DESCRIPTION,
  SITE_IMAGE,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  urlAbsoluta,
} from '@/lib/site';

// La portada muestra datos de Supabase; debe refrescarse para reflejar las
// reseñas nuevas sin esperar a un nuevo despliegue.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'es_SV',
    siteName: SITE_BRAND,
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SITE_IMAGE],
  },
};

interface ResenaHomeRow {
  id: number;
  negocio_id: number;
  descripcion: string;
  calificacion: number;
  created_at: string;
}

const datosEstructurados = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_BRAND,
  alternateName: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: 'es-SV',
  spatialCoverage: {
    '@type': 'Country',
    name: 'El Salvador',
  },
  publisher: {
    '@type': 'Organization',
    name: SITE_BRAND,
    alternateName: SITE_NAME,
    url: SITE_URL,
    logo: urlAbsoluta(SITE_IMAGE),
  },
};

export default async function HomePage() {
  // Cada fila es un negocio único; el promedio y la cantidad vienen de sus reseñas.
  const [{ data: negocios, error }, { data: resenasData }] = await Promise.all([
    supabase
      .from('negocios')
      .select(
        'id, nombre, categoria, descripcion, direccion, calificacion_promedio, total_resenas, es_promocionado, horario, nombre_propietario, telefono_contacto, redes_sociales, created_at'
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('resenas')
      .select('id, negocio_id, descripcion, calificacion, created_at')
      .order('created_at', { ascending: false })
      .limit(3),
  ]);

  const listaNegocios: Negocio[] = error || !negocios ? [] : (negocios as Negocio[]);

  // Filtrar de forma segura los comercios postulados para el espacio gratuito
  const emprendedoresPromocionados = listaNegocios.filter(
    (n) => n.es_promocionado === true
  );

  // Extraer los rubros únicos registrados
  const categoriasUnicas = Array.from(
    new Set(listaNegocios.map((n) => n.categoria))
  );

  // Prueba social: últimas reseñas o, si aún no hay, negocios recién sumados.
  const negocioPorId = new Map(listaNegocios.map((negocio) => [negocio.id, negocio]));
  const resenasRecientes: ResenaReciente[] = (
    (resenasData ?? []) as ResenaHomeRow[]
  )
    .map((resena) => {
      const negocio = negocioPorId.get(resena.negocio_id);
      const calificacion = Number(resena.calificacion);
      if (!negocio || calificacion < 1 || calificacion > 5) return null;

      return {
        id: resena.id,
        negocio_id: resena.negocio_id,
        nombre: negocio.nombre,
        categoria: negocio.categoria,
        descripcion: resena.descripcion,
        calificacion,
        created_at: resena.created_at,
      };
    })
    .filter((resena): resena is ResenaReciente => resena !== null)
    .slice(0, 3);

  const negociosRecientes: NegocioReciente[] = [...listaNegocios]
    .filter((negocio) => Boolean(negocio.created_at))
    .sort(
      (a, b) =>
        new Date(b.created_at ?? 0).getTime() -
        new Date(a.created_at ?? 0).getTime()
    )
    .slice(0, 3)
    .map((negocio) => ({
      id: negocio.id,
      nombre: negocio.nombre,
      categoria: negocio.categoria,
      direccion: negocio.direccion ?? null,
      calificacion_promedio: Number(negocio.calificacion_promedio) || 0,
      total_resenas: Number(negocio.total_resenas) || 0,
    }));

  const totalResenas = listaNegocios.reduce(
    (total, negocio) => total + (Number(negocio.total_resenas) || 0),
    0
  );

  // Páginas que se guardan en el celular para poder abrirlas sin conexión
  const paginasParaOffline = [
    '/resenas',
    '/reportar',
    ...categoriasUnicas.map((categoria) => `/categorias/${categoria}`),
    ...listaNegocios.slice(0, 30).map((negocio) => `/negocios/${negocio.id}`),
  ];

  return (
    <main className="mx-auto mt-6 max-w-4xl p-4 sm:mt-10 sm:p-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(datosEstructurados).replace(/</g, '\\u003c'),
        }}
      />
      <OfflinePrefetch urls={paginasParaOffline} />

      {/* Encabezado Principal Amigable Adaptado a Modo Oscuro */}
      <section className="mb-12 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-8 text-center transition-colors dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-800 sm:py-12">
        <p className="mx-auto mb-3 inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900">
          Guía Comercial Comunitaria
        </p>
        <h1 className="mb-3 break-words text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl">
          Guía Comercial Vecinal 🏙️
        </h1>
        <p className="mx-auto mb-6 max-w-xl px-2 text-base leading-relaxed text-gray-600 dark:text-gray-400 sm:px-4">
          GuíaVecinal es tu espacio para descubrir, calificar y apoyar a los
          pequeños negocios y comercios locales en El Salvador. Comparte tus
          experiencias y ayuda a otros vecinos a elegir mejor.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/reportar"
            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-lg shadow-sm text-sm transition-all transform hover:-translate-y-0.5"
          >
            ⭐ Escribir una Reseña
          </Link>
          <Link
            href="/resenas"
            className="inline-block bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold px-6 py-2.5 rounded-lg shadow-sm text-sm transition-all transform hover:-translate-y-0.5 dark:bg-zinc-900 dark:text-indigo-300 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            📋 Ver reseñas publicadas
          </Link>
        </div>
      </section>

      {/* Vitrina comercial comunitaria fija */}
      <VitrinaEmprendedores
        lista={emprendedoresPromocionados}
        totalNegocios={listaNegocios.length}
        totalResenas={totalResenas}
      />

      {/* Buscador + actividad reciente + exploración por sector */}
      <BuscadorNegocios
        negociosIniciales={listaNegocios}
        categoriasDisponibles={categoriasUnicas}
      >
        <ActividadReciente
          resenas={resenasRecientes}
          negocios={negociosRecientes}
        />
      </BuscadorNegocios>
    </main>
  );
}
