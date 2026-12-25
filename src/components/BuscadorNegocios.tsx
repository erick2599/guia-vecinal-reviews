'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { infoCategoria } from '@/lib/categorias';

// Definición de la estructura de datos que recibe el componente
interface NegocioBasico {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  direccion?: string | null;
  calificacion_promedio?: number | null;
  total_resenas?: number | null;
}

interface BuscadorProps {
  negociosIniciales: NegocioBasico[];
  categoriasDisponibles: string[];
  children?: ReactNode;
}

function Estrellas({ valor }: { valor: number }) {
  const estrellas = Math.max(0, Math.min(5, Math.round(Number(valor) || 0)));
  return (
    <span className="text-amber-500 text-sm" aria-label={`${estrellas} de 5 estrellas`}>
      {'★'.repeat(estrellas)}
      <span className="text-gray-300">{'☆'.repeat(5 - estrellas)}</span>
    </span>
  );
}

export default function BuscadorNegocios({
  negociosIniciales,
  categoriasDisponibles,
  children,
}: BuscadorProps) {
  const [busqueda, setBusqueda] = useState('');

  // Filtrado en tiempo real según lo que escribe el usuario
  const negociosFiltrados = negociosIniciales.filter((n) => {
    const termino = busqueda.toLowerCase().trim();
    if (!termino) return false; // Si no hay búsqueda, no mostramos sugerencias individuales aquí

    return (
      n.nombre.toLowerCase().includes(termino) ||
      n.descripcion.toLowerCase().includes(termino) ||
      (n.direccion && n.direccion.toLowerCase().includes(termino))
    );
  });

  return (
    <div className="space-y-10">
      {/* Barra de entrada de búsqueda */}
      <div className="max-w-md mx-auto -mt-6 mb-8 relative z-10 px-4">
        <div className="relative shadow-md rounded-xl">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xl pointer-events-none">
            🔍
          </span>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, palabra clave o dirección..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-base text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
          />
          {busqueda && (
            <button
              onClick={() => setBusqueda('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 text-xs"
            >
              Borrar
            </button>
          )}
        </div>
      </div>

      {/* RESULTADOS DE BÚSQUEDA EN TIEMPO REAL */}
      {busqueda && (
        <section className="animate-fadeIn rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 sm:p-6">
          <h2 className="mb-4 flex flex-wrap items-center gap-2 text-base font-bold text-gray-800 sm:text-lg">
            <span className="min-w-0 break-words">
              ✨ Resultados de búsqueda para &ldquo;{busqueda}&rdquo;
            </span>
            <span className="shrink-0 rounded-full bg-indigo-200 px-2 py-0.5 text-xs text-indigo-800">
              {negociosFiltrados.length} encontrados
            </span>
          </h2>

          {negociosFiltrados.length === 0 ? (
            <p className="text-gray-500 text-sm italic py-2">
              No encontramos ningún comercio que coincida con esos términos. ¡Puedes intentar con otra palabra!
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {negociosFiltrados.map((n) => (
                <Link
                  key={n.id}
                  href={`/negocios/${n.id}`}
                  className="block p-4 border border-gray-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <h3 className="min-w-0 break-words font-bold text-gray-900 transition-colors group-hover:text-indigo-600">
                      {n.nombre}
                    </h3>
                    <span className="max-w-[45%] shrink-0 truncate rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold capitalize text-gray-600">
                      {infoCategoria(n.categoria).nombre}
                    </span>
                  </div>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <Estrellas valor={n.calificacion_promedio ?? 0} />
                    <span className="text-[11px] font-semibold text-gray-500">
                      {(Number(n.calificacion_promedio) || 0).toFixed(1)} · {n.total_resenas ?? 0}{' '}
                      {(n.total_resenas ?? 0) === 1 ? 'reseña' : 'reseñas'}
                    </span>
                  </div>
                  <p className="text-gray-600 text-xs line-clamp-2 mb-2 italic">
                    &ldquo;{n.descripcion}&rdquo;
                  </p>
                  {n.direccion && (
                    <span className="text-[11px] text-gray-400 block truncate">
                      📍 {n.direccion}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Actividad reciente: se oculta mientras hay una búsqueda activa para
          no mezclarla con los resultados filtrados. */}
      {!busqueda && children}

      {/* SECCIÓN ESTÁTICA: EXPLORACIÓN POR SECTORES GENERALES */}
      <section>
        <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-2">
          Explorar por sector comercial
        </h2>

        {categoriasDisponibles.length === 0 ? (
          <p className="text-gray-500 italic">Comienza registrando el primer negocio de la ciudad.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {categoriasDisponibles.map((slug) => {
              const info = infoCategoria(slug);
              return (
                <Link
                  key={slug}
                  href={`/categorias/${slug}`}
                  className="flex items-center p-5 border border-gray-200 rounded-xl bg-white shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group"
                >
                  <span className="text-3xl mr-4" role="img" aria-hidden="true">
                    {info.icono}
                  </span>
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors capitalize text-sm">
                      {info.nombre}
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Ver todas las opiniones →
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
