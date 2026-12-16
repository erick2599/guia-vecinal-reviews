import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import BuscadorNegocios from '@/components/BuscadorNegocios';
import VitrinaEmprendedores from '@/components/VitrinaEmprendedores';
import OfflinePrefetch from '@/components/OfflinePrefetch';
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SHORT_NAME,
  SITE_URL,
  urlAbsoluta,
} from '@/lib/site';

// La portada muestra datos de Supabase; debe refrescarse para reflejar las
// reseñas nuevas sin esperar a un nuevo despliegue.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    url: SITE_URL,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

const datosEstructurados = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: SITE_SHORT_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: 'es-SV',
  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: urlAbsoluta('/icons/icon-512.png'),
  },
};

export default async function HomePage() {
  // Cada fila es un negocio único; el promedio y la cantidad vienen de sus reseñas.
  const { data: negocios, error } = await supabase
    .from('negocios')
    .select('id, nombre, categoria, descripcion, direccion, calificacion_promedio, total_resenas, es_promocionado, horario, nombre_propietario, telefono_contacto, redes_sociales');

  const listaNegocios = error || !negocios ? [] : negocios;

  // Filtrar de forma segura los comercios postulados para el espacio gratuito
  const emprendedoresPromocionados = listaNegocios.filter(n => n.es_promocionado === true);

  // Extraer los rubros únicos registrados
  const categoriasUnicas = Array.from(new Set(listaNegocios.map((n) => n.categoria)));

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
        <h1 className="mb-3 break-words text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl">
          Guía Comercial Vecinal 🏙️
        </h1>
        <p className="mx-auto mb-6 max-w-xl px-2 text-base leading-relaxed text-gray-600 dark:text-gray-400 sm:px-4">
          Tu espacio para calificar y descubrir los pequeños negocios de nuestra ciudad.
          Comparte tus buenas experiencias y ayuda a mejorar los servicios locales.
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
      <VitrinaEmprendedores lista={emprendedoresPromocionados} />

      {/* Inyección del Buscador Dinámico de Cliente */}
      <BuscadorNegocios
        negociosIniciales={listaNegocios}
        categoriasDisponibles={categoriasUnicas}
      />
    </main>
  );
}
