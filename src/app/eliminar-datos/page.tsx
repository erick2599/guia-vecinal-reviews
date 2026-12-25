import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTACTO_EMAIL, SITE_BRAND, SITE_IMAGE, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Eliminar mis datos o mi cuenta',
  description:
    'Solicita la eliminación de una reseña, de una solicitud de verificación o de tu cuenta de comercio en GuíaVecinal.',
  alternates: { canonical: '/eliminar-datos' },
  openGraph: {
    type: 'website',
    locale: 'es_SV',
    siteName: SITE_BRAND,
    url: `${SITE_URL}/eliminar-datos`,
    title: 'Eliminar mis datos o mi cuenta | GuíaVecinal',
    description: 'Indícanos qué deseas eliminar y te confirmaremos por correo.',
    images: [SITE_IMAGE],
  },
};

function enlaceCorreo(asunto: string, cuerpo: string) {
  return `mailto:${CONTACTO_EMAIL}?subject=${encodeURIComponent(
    asunto
  )}&body=${encodeURIComponent(cuerpo)}`;
}

function Opcion({
  titulo,
  descripcion,
  href,
  textoBoton,
}: {
  titulo: string;
  descripcion: string;
  href: string;
  textoBoton: string;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
        {titulo}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        {descripcion}
      </p>
      {/* El correo no se muestra: el enlace abre el cliente de correo del visitante. */}
      <a
        href={href}
        className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
      >
        ✉️ {textoBoton}
      </a>
    </section>
  );
}

export default function EliminarDatosPage() {
  return (
    <main className="mx-auto mb-16 mt-6 max-w-3xl p-4 sm:mt-10 sm:p-6">
      <header className="mb-8">
        <Link
          href="/"
          className="text-sm text-gray-500 transition-colors hover:text-indigo-600"
        >
          ← Volver al inicio
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
          Eliminar mis datos o mi cuenta
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
          Si publicaste una reseña, enviaste una solicitud de verificación o
          tienes una cuenta de comercio, puedes pedirnos que eliminemos la
          información asociada. Elige la opción que corresponda: se abrirá tu
          aplicación de correo con el asunto ya preparado.
        </p>
      </header>

      <div className="space-y-5">
        <Opcion
          titulo="Eliminar una reseña"
          descripcion="Indica el nombre del negocio y la fecha aproximada de publicación. Si adjuntaste una fotografía, también se eliminará."
          href={enlaceCorreo(
            'Solicitud de eliminación de una reseña',
            'Hola Erick,\n\nQuiero solicitar la eliminación de la reseña publicada en el negocio: [nombre del negocio].\nFecha aproximada: [fecha].\n\nGracias.'
          )}
          textoBoton="Solicitar eliminación de reseña"
        />

        <Opcion
          titulo="Eliminar una cuenta de comercio"
          descripcion="Escribe el correo que usaste para ingresar al portal. Eliminaremos la cuenta y las respuestas oficiales asociadas a ella."
          href={enlaceCorreo(
            'Solicitud de eliminación de cuenta de comercio',
            'Hola Erick,\n\nQuiero solicitar la eliminación de mi cuenta de comercio.\nCorreo de la cuenta: [tu correo].\n\nGracias.'
          )}
          textoBoton="Solicitar eliminación de cuenta"
        />

        <Opcion
          titulo="Eliminar una solicitud de verificación"
          descripcion="Indica el correo que usaste al enviar la solicitud para que podamos localizarla."
          href={enlaceCorreo(
            'Solicitud de eliminación de verificación',
            'Hola Erick,\n\nQuiero solicitar la eliminación de mi solicitud de verificación.\nCorreo usado: [tu correo].\n\nGracias.'
          )}
          textoBoton="Solicitar eliminación de verificación"
        />
      </div>

      <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-5 text-sm leading-relaxed text-gray-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300">
        <p className="font-semibold text-gray-900 dark:text-gray-100">
          ¿Qué ocurre después?
        </p>
        <p className="mt-2">
          Revisaremos la solicitud, eliminaremos los datos que correspondan y te
          confirmaremos por correo cuando esté listo.
        </p>
        <p className="mt-2">
          Nunca te pediremos tu contraseña por correo electrónico. Si necesitas
          más información, consulta la{' '}
          <Link
            href="/privacidad"
            className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            política de privacidad
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
