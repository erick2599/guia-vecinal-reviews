import Link from 'next/link';
import { infoCategoria } from '@/lib/categorias';

export interface ResenaReciente {
  id: number;
  negocio_id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  calificacion: number;
  created_at: string;
}

export interface NegocioReciente {
  id: number;
  nombre: string;
  categoria: string;
  direccion: string | null;
  calificacion_promedio: number;
  total_resenas: number;
}

interface Props {
  resenas: ResenaReciente[];
  negocios: NegocioReciente[];
}

const formatoFecha = new Intl.DateTimeFormat('es-SV', {
  day: 'numeric',
  month: 'short',
});

function formatearFecha(fecha: string) {
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? '' : formatoFecha.format(valor);
}

function Estrellas({ valor }: { valor: number }) {
  const estrellas = Math.max(0, Math.min(5, Math.round(Number(valor) || 0)));
  return (
    <span
      className="text-xs text-amber-500"
      aria-label={`${estrellas} de 5 estrellas`}
    >
      {'★'.repeat(estrellas)}
      <span className="text-gray-300">{'☆'.repeat(5 - estrellas)}</span>
    </span>
  );
}

/**
 * Prueba social compacta para la portada: máximo 3 tarjetas con las últimas
 * reseñas o, si todavía no hay opiniones, con los negocios recién sumados.
 */
export default function ActividadReciente({ resenas, negocios }: Props) {
  const hayResenas = resenas.length > 0;
  const hayNegocios = negocios.length > 0;

  if (!hayResenas && !hayNegocios) return null;

  const resenasVisibles = resenas.slice(0, 3);
  const negociosVisibles = negocios.slice(0, 3);

  return (
    <section
      aria-labelledby="actividad-reciente-titulo"
      className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2 border-b border-gray-100 pb-3 dark:border-zinc-800">
        <div>
          <h2
            id="actividad-reciente-titulo"
            className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-gray-100 sm:text-lg"
          >
            <span aria-hidden="true">{hayResenas ? '⭐' : '🆕'}</span>{' '}
            {hayResenas
              ? 'Últimas reseñas de la comunidad'
              : 'Negocios recién sumados'}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {hayResenas
              ? 'Experiencias recientes de vecinos en comercios locales de El Salvador.'
              : 'Pequeños negocios que ya forman parte de GuíaVecinal.'}
          </p>
        </div>

        {hayResenas && (
          <Link
            href="/resenas"
            className="text-xs font-semibold text-indigo-600 transition-colors hover:text-indigo-700 hover:underline dark:text-indigo-400"
          >
            Ver todas las reseñas →
          </Link>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {hayResenas
          ? resenasVisibles.map((resena) => {
              const categoria = infoCategoria(resena.categoria);
              const fecha = formatearFecha(resena.created_at);

              return (
                <Link
                  key={resena.id}
                  href={`/negocios/${resena.negocio_id}`}
                  className="group flex min-w-0 flex-col rounded-xl border border-gray-200 bg-gray-50/70 p-3 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-800/40 dark:hover:border-indigo-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 line-clamp-1 text-sm font-bold text-gray-900 transition-colors group-hover:text-indigo-600 dark:text-gray-100 dark:group-hover:text-indigo-400">
                      {resena.nombre}
                    </h3>
                    <span className="shrink-0 text-xs font-bold text-amber-500">
                      {resena.calificacion}/5
                    </span>
                  </div>

                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                    <span>
                      {categoria.icono} {categoria.corto}
                    </span>
                    {fecha && <span>· {fecha}</span>}
                  </div>

                  <div className="mt-1.5">
                    <Estrellas valor={resena.calificacion} />
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                    “{resena.descripcion}”
                  </p>
                </Link>
              );
            })
          : negociosVisibles.map((negocio) => {
              const categoria = infoCategoria(negocio.categoria);

              return (
                <Link
                  key={negocio.id}
                  href={`/negocios/${negocio.id}`}
                  className="group flex min-w-0 flex-col rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 transition-all hover:border-emerald-200 hover:bg-white hover:shadow-sm dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:hover:border-emerald-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 line-clamp-1 text-sm font-bold text-gray-900 transition-colors group-hover:text-emerald-700 dark:text-gray-100 dark:group-hover:text-emerald-400">
                      {negocio.nombre}
                    </h3>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Nuevo
                    </span>
                  </div>

                  <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                    {categoria.icono} {categoria.corto}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Estrellas valor={negocio.calificacion_promedio} />
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                      {negocio.calificacion_promedio.toFixed(1)} ·{' '}
                      {negocio.total_resenas}{' '}
                      {negocio.total_resenas === 1 ? 'reseña' : 'reseñas'}
                    </span>
                  </div>

                  {negocio.direccion && (
                    <p className="mt-2 line-clamp-1 text-[11px] text-gray-500 dark:text-gray-400">
                      📍 {negocio.direccion}
                    </p>
                  )}
                </Link>
              );
            })}
      </div>
    </section>
  );
}
