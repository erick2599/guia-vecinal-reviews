'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { mensajeSeguro } from '@/lib/errores';
import { CATEGORIAS, infoCategoria } from '@/lib/categorias';
import { normalizarTexto } from '@/lib/normalizar';
import ConsentimientoPrivacidad from '@/components/ConsentimientoPrivacidad';
import Link from 'next/link';

interface NegocioOpcion {
  id: number;
  nombre: string;
  categoria: string;
  direccion: string | null;
}

export default function ReportarPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados comunes del formulario
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [categoria, setCategoria] = useState('tiendas');
  const [descripcion, setDescripcion] = useState('');
  const [calificacion, setCalificacion] = useState(0);
  const [estrellasHover, setEstrellasHover] = useState(0);
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);
  const [archivoFoto, setArchivoFoto] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const inputFotoRef = useRef<HTMLInputElement>(null);

  // Negocios ya registrados: sirven para sumar reseñas en vez de repetirlos.
  const [negociosExistentes, setNegociosExistentes] = useState<NegocioOpcion[]>([]);
  const [negocioSeleccionado, setNegocioSeleccionado] = useState<number | null>(null);

  // Estados para Promoción de Negocios
  const [esPromocionado, setEsPromocionado] = useState(false);
  const [horario, setHorario] = useState('');
  const [nombrePropietario, setNombrePropietario] = useState('');
  const [telefonoContacto, setTelefonoContacto] = useState('');
  const [redesSociales, setRedesSociales] = useState('');

  useEffect(() => {
    let activo = true;

    supabase
      .from('negocios')
      .select('id, nombre, categoria, direccion')
      .order('nombre', { ascending: true })
      .then(({ data }) => {
        if (activo && data) setNegociosExistentes(data as NegocioOpcion[]);
      });

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (fotoPreview) URL.revokeObjectURL(fotoPreview);
    };
  }, [fotoPreview]);

  const seleccionarNegocio = (valor: string) => {
    const id = valor ? Number(valor) : null;
    setNegocioSeleccionado(id);

    const opcion = negociosExistentes.find((n) => n.id === id);
    if (opcion) {
      setNombre(opcion.nombre);
      setCategoria(opcion.categoria);
      setDireccion(opcion.direccion ?? '');
    }
  };

  const seleccionarFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0] ?? null;
    setError(null);

    if (!archivo) {
      setArchivoFoto(null);
      setFotoPreview(null);
      return;
    }

    if (!archivo.type.startsWith('image/')) {
      setError('La fotografía debe ser una imagen (JPG, PNG o WebP).');
      e.target.value = '';
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setError('La fotografía no puede pesar más de 5 MB.');
      e.target.value = '';
      return;
    }

    setArchivoFoto(archivo);
    setFotoPreview(URL.createObjectURL(archivo));
  };

  const quitarFoto = () => {
    setArchivoFoto(null);
    setFotoPreview(null);
    if (inputFotoRef.current) inputFotoRef.current.value = '';
  };

  const limpiarFotoSubida = async (nombreArchivo: string | null) => {
    if (!nombreArchivo) return;
    try {
      await supabase.storage.from('fotos-resenas').remove([nombreArchivo]);
    } catch {
      // La limpieza es secundaria; no cambia el mensaje del usuario.
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!nombre.trim() || !descripcion.trim()) {
      setError('Por favor, completa todos los campos requeridos (Nombre y Descripción).');
      setLoading(false);
      return;
    }

    if (calificacion < 1) {
      setError('Por favor, selecciona una calificación de 1 a 5 estrellas.');
      setLoading(false);
      return;
    }

    if (!aceptaPrivacidad) {
      setError('Debes aceptar la política de privacidad para publicar.');
      setLoading(false);
      return;
    }

    let urlPublicaImagen: string | null = null;
    let nombreArchivoSubido: string | null = null;

    try {
      if (archivoFoto) {
        const extension = archivoFoto.name.split('.').pop()?.toLowerCase() || 'jpg';
        const nombreArchivo = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${extension}`;
        nombreArchivoSubido = nombreArchivo;

        const { error: uploadError } = await supabase.storage
          .from('fotos-resenas')
          .upload(nombreArchivo, archivoFoto, {
            contentType: archivoFoto.type,
            cacheControl: '3600',
          });

        if (uploadError) {
          setError(mensajeSeguro('subir'));
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from('fotos-resenas')
          .getPublicUrl(nombreArchivo);

        urlPublicaImagen = publicUrlData.publicUrl;
      }

      // Si el vecino eligió un negocio existente, se usa esa id. Si solo
      // escribió el nombre, se compara de forma normalizada antes de crear.
      const nombreNormalizado = normalizarTexto(nombre);
      const idExistente =
        negocioSeleccionado ??
        negociosExistentes.find(
          (n) =>
            n.categoria === categoria &&
            normalizarTexto(n.nombre) === nombreNormalizado
        )?.id ??
        null;

      const { data, error: guardarError } = await supabase.rpc('crear_resena', {
        p_nombre: nombre.trim(),
        p_categoria: categoria,
        p_descripcion: descripcion.trim(),
        p_calificacion: Number(calificacion),
        p_direccion: direccion.trim() || null,
        p_imagen_url: urlPublicaImagen,
        p_negocio_id: idExistente,
        p_es_promocionado: esPromocionado,
        p_horario: esPromocionado ? horario.trim() : null,
        p_nombre_propietario: esPromocionado ? nombrePropietario.trim() : null,
        p_telefono_contacto: esPromocionado ? telefonoContacto.trim() : null,
        p_redes_sociales: esPromocionado ? redesSociales.trim() : null,
      });

      if (guardarError) {
        await limpiarFotoSubida(nombreArchivoSubido);
        setError(mensajeSeguro('guardar'));
        return;
      }

      const fila = Array.isArray(data) ? data[0] : data;
      const destino = fila?.negocio_id ?? idExistente;

      router.push(destino ? `/negocios/${destino}` : `/categorias/${categoria}`);
      router.refresh();
    } catch {
      await limpiarFotoSubida(nombreArchivoSubido);
      setError(mensajeSeguro('guardar'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto mb-20 mt-6 max-w-xl rounded-xl border border-gray-100 bg-white p-4 shadow-md sm:mt-10 sm:p-6">
      <div className="mb-6">
        <Link href="/" className="text-sm text-gray-500 hover:underline">
          ← Volver al inicio
        </Link>
        <h1 className="text-2xl font-bold text-gray-950 mt-2">
          Publicar un Servicio o Reseña Comercial 📝
        </h1>
        <p className="text-gray-600 text-sm mt-1">
          Utiliza este espacio tanto para calificar una experiencia como para dar a conocer tu propio negocio local de forma gratuita.
        </p>
      </div>

      {error && (
        <div className="mb-4 break-words rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Casilla de verificación: Dueño vs Cliente */}
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-4 space-y-2">
          <label className="flex items-center gap-2 font-bold text-gray-900 cursor-pointer">
            <input
              type="checkbox"
              checked={esPromocionado}
              onChange={(e) => setEsPromocionado(e.target.checked)}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
            />
            <span>📢 ¡Soy propietario y quiero publicar mi negocio gratis!</span>
          </label>
          <p className="text-xs text-gray-500">
            Marca esta casilla si eres el dueño del comercio para desbloquear tu formulario personalizado de presentación.
          </p>
        </div>

        {/* Negocio existente: evita crear fichas repetidas */}
        <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4 space-y-2">
          <label htmlFor="negocio-existente" className="block text-sm font-semibold text-gray-800">
            ¿El negocio ya está en la guía?
          </label>
          <select
            id="negocio-existente"
            value={negocioSeleccionado ?? ''}
            onChange={(e) => seleccionarNegocio(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="">No, es un negocio nuevo</option>
            {negociosExistentes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.nombre} — {infoCategoria(n.categoria).corto}
                {n.direccion ? ` · ${n.direccion}` : ''}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500">
            Si lo seleccionas, tu calificación y opinión se sumarán a ese negocio en lugar de crear otro igual.
          </p>
        </div>

        {/* Nombre */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            {esPromocionado ? 'Nombre de tu negocio o emprendimiento *' : 'Nombre del negocio o establecimiento *'}
          </label>
          <input
            type="text"
            required
            readOnly={negocioSeleccionado !== null}
            value={nombre}
            onChange={(e) => {
              setNegocioSeleccionado(null);
              setNombre(e.target.value);
            }}
            placeholder="Ej: Panadería Gaitan o Taller Mecánico Silva"
            className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm read-only:bg-gray-100"
          />
          {negocioSeleccionado !== null && (
            <p className="mt-1 text-xs font-semibold text-indigo-700">
              Estás sumando tu reseña a este negocio. Para cambiarlo, elige otra opción arriba.
            </p>
          )}
        </div>

        {/* Campos condicionales para dueños */}
        {esPromocionado && (
          <div className="space-y-4 p-4 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
            <p className="text-xs font-bold text-indigo-900 uppercase tracking-wider">📋 Ficha del Propietario:</p>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Tu nombre completo *</label>
              <input
                type="text"
                required={esPromocionado}
                value={nombrePropietario}
                onChange={(e) => setNombrePropietario(e.target.value)}
                placeholder="Ej: Erick Gaitan"
                className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Teléfono o WhatsApp de contacto</label>
                <input
                  type="text"
                  value={telefonoContacto}
                  onChange={(e) => setTelefonoContacto(e.target.value)}
                  placeholder="Ej: +503 7000-0000"
                  className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Redes Sociales</label>
                <input
                  type="text"
                  value={redesSociales}
                  onChange={(e) => setRedesSociales(e.target.value)}
                  placeholder="Ej: @panaderiagaitan"
                  className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Horario de atención</label>
              <input
                type="text"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                placeholder="Ej: Todos los días de 7:00 AM a 3:00 PM"
                className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
          </div>
        )}

        {/* Dirección */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Dirección o ubicación física del local
          </label>
          <input
            type="text"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
            placeholder="Ej: Av. Principal #123, Frente al parque"
            className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm"
          />
        </div>

        {/* Categoría */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Categoría del Rubro *</label>
          <select
            value={categoria}
            disabled={negocioSeleccionado !== null}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm disabled:bg-gray-100"
          >
            {Object.entries(CATEGORIAS).map(([slug, info]) => (
              <option key={slug} value={slug}>
                {info.icono} {info.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Calificación con estrellas */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Calificación de tu experiencia *
          </label>
          <div
            role="radiogroup"
            aria-label="Calificación en estrellas"
            className="flex flex-wrap items-center gap-1"
          >
            {[1, 2, 3, 4, 5].map((valor) => {
              const activa = valor <= (estrellasHover || calificacion);
              return (
                <button
                  key={valor}
                  type="button"
                  role="radio"
                  aria-checked={calificacion === valor}
                  aria-label={`${valor} ${valor === 1 ? 'estrella' : 'estrellas'}`}
                  onClick={() => setCalificacion(valor)}
                  onMouseEnter={() => setEstrellasHover(valor)}
                  onMouseLeave={() => setEstrellasHover(0)}
                  onFocus={() => setEstrellasHover(valor)}
                  onBlur={() => setEstrellasHover(0)}
                  className={`text-4xl leading-none transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded ${
                    activa ? 'text-amber-400' : 'text-gray-300'
                  }`}
                >
                  ★
                </button>
              );
            })}
            <span className="ml-2 text-sm font-semibold text-gray-600">
              {calificacion > 0
                ? `${calificacion} de 5 estrellas`
                : 'Toca las estrellas para calificar'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Selecciona de 1 a 5 estrellas según tu experiencia.
          </p>
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Descripción de tu experiencia *</label>
          <textarea
            required
            rows={4}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Describe qué ocurrió, qué te gustó o qué podría mejorar..."
            className="block min-h-28 w-full max-w-full resize-y rounded-lg border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-indigo-500 sm:text-sm"
          ></textarea>
        </div>

        {/* Fotografía opcional */}
        <div>
          <label
            htmlFor="foto"
            className="block text-sm font-semibold text-gray-700 mb-1"
          >
            Fotografía del lugar{' '}
            <span className="font-normal text-gray-500">(opcional)</span>
          </label>
          <input
            ref={inputFotoRef}
            id="foto"
            type="file"
            accept="image/*"
            onChange={seleccionarFoto}
            className="block w-full max-w-full rounded-lg border border-gray-200 text-base text-gray-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
          />
          <p className="text-xs text-gray-500 mt-1">
            JPG, PNG o WebP · máximo 5 MB. Se mostrará junto a tu reseña.
          </p>

          {fotoPreview && (
            <div className="relative mt-3 max-w-full">
              <img
                src={fotoPreview}
                alt="Vista previa de la fotografía"
                className="h-auto max-h-56 w-auto max-w-full rounded-xl border border-gray-200 bg-gray-50 object-contain"
              />
              <button
                type="button"
                onClick={quitarFoto}
                className="absolute top-2 right-2 rounded-full bg-black/60 text-white text-xs font-semibold px-2.5 py-1 hover:bg-black/80"
              >
                Quitar
              </button>
            </div>
          )}
        </div>

        {/* Consentimiento de privacidad */}
        <ConsentimientoPrivacidad
          checked={aceptaPrivacidad}
          onChange={setAceptaPrivacidad}
        />

        {/* Botón de Envío */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all disabled:bg-gray-400"
        >
          {loading ? 'Guardando información...' : '🚀 Publicar Ahora'}
        </button>

      </form>
    </main>
  );
}
