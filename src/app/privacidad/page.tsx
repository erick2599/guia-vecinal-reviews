import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTACTO_EMAIL, SITE_BRAND, SITE_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description:
    'Conoce qué datos recopila GuíaVecinal (Guía Comercial Comunitaria), para qué se usan, dónde se guardan y cómo solicitar su eliminación.',
  alternates: { canonical: '/privacidad' },
  openGraph: {
    type: 'website',
    locale: 'es_SV',
    siteName: SITE_BRAND,
    url: `${SITE_URL}/privacidad`,
    title: 'Política de privacidad | GuíaVecinal',
    description: 'Información sobre el tratamiento de tus datos en GuíaVecinal.',
    images: [SITE_IMAGE],
  },
};

const correo = (asunto: string) =>
  `mailto:${CONTACTO_EMAIL}?subject=${encodeURIComponent(asunto)}`;

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-2 text-lg font-bold text-gray-900 dark:text-gray-100">
        {titulo}
      </h2>
      <div className="space-y-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        {children}
      </div>
    </section>
  );
}

export default function PrivacidadPage() {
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
          Política de privacidad
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Última actualización: 16 de diciembre de 2026
        </p>
      </header>

      <div className="space-y-5">
        <Seccion titulo="Responsable del sitio">
          <p>
            {SITE_NAME} (GuíaVecinal) es un proyecto comunitario dirigido por{' '}
            <strong className="font-semibold text-gray-800 dark:text-gray-100">
              Erick Gaitan
            </strong>
            . Para cualquier consulta sobre privacidad o para ejercer tus
            derechos, usa el enlace de contacto al final de esta página.
          </p>
        </Seccion>

        <Seccion titulo="Qué datos recopilamos">
          <ul className="list-inside list-disc space-y-1.5">
            <li>
              <strong className="font-semibold text-gray-800 dark:text-gray-100">
                Reseñas publicadas:
              </strong>{' '}
              nombre del negocio, descripción u opinión, calificación y
              dirección opcional.
            </li>
            <li>
              <strong className="font-semibold text-gray-800 dark:text-gray-100">
                Ficha del propietario (solo si marcas la casilla correspondiente):
              </strong>{' '}
              nombre del propietario, teléfono o WhatsApp, redes sociales y
              horario de atención.
            </li>
            <li>
              <strong className="font-semibold text-gray-800 dark:text-gray-100">
                Fotografía opcional:
              </strong>{' '}
              una imagen que adjuntas como evidencia de la reseña.
            </li>
            <li>
              <strong className="font-semibold text-gray-800 dark:text-gray-100">
                Solicitudes de verificación:
              </strong>{' '}
              nombre del solicitante, correo electrónico, nombre del negocio,
              dirección y el mensaje de verificación que nos envías.
            </li>
            <li>
              <strong className="font-semibold text-gray-800 dark:text-gray-100">
                Cuentas de comercios:
              </strong>{' '}
              correo electrónico y contraseña. La contraseña es gestionada por
              el servicio de autenticación y no se muestra en el sitio.
            </li>
            <li>
              Los proveedores de alojamiento y base de datos pueden registrar
              datos técnicos habituales como dirección IP, navegador y fecha de
              acceso como parte de sus servicios.
            </li>
          </ul>
        </Seccion>

        <Seccion titulo="Para qué usamos tus datos">
          <p>
            Los datos se usan únicamente para publicar reseñas y fichas de
            negocios, permitir que los comercios verificados respondan
            oficialmente, gestionar las solicitudes de verificación y mantener
            el funcionamiento de la aplicación.
          </p>
        </Seccion>

        <Seccion titulo="Qué información es pública">
          <p>
            Las reseñas, los nombres de los negocios, las calificaciones, las
            descripciones y las fotografías adjuntas son públicos y pueden ser
            vistos por cualquier visitante. Si eres propietario y completas la
            ficha promocional, también se muestran los datos de contacto que
            decidiste compartir.
          </p>
          <p>
            Los correos electrónicos y las contraseñas no se muestran
            públicamente en ninguna página.
          </p>
        </Seccion>

        <Seccion titulo="Dónde se guardan">
          <p>
            La información se almacena en Supabase (región us-east-1) y el sitio
            se sirve desde Vercel. Las páginas que visitas pueden guardarse en
            tu propio dispositivo mediante el service worker para que la app
            funcione sin conexión; puedes borrarlas desde los datos del sitio en
            tu navegador.
          </p>
        </Seccion>

        <Seccion titulo="Cookies y tecnologías locales">
          <p>
            No usamos cookies publicitarias ni rastreadores de terceros para
            crear perfiles. Guardamos en tu navegador una preferencia para no
            volver a mostrar el aviso de instalación, y usamos el service worker
            para el modo sin conexión. Las fuentes tipográficas se sirven desde
            el propio sitio.
          </p>
        </Seccion>

        <Seccion titulo="Conservación y eliminación">
          <p>
            Los datos permanecen mientras la reseña, la solicitud o la cuenta
            siga activa. Puedes pedir en cualquier momento el acceso, la
            corrección o la eliminación de tus datos escribiéndonos desde el
            enlace de contacto. También puedes revisar el paso a paso en la
            página{' '}
            <Link
              href="/eliminar-datos"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Eliminar mis datos
            </Link>
            .
          </p>
        </Seccion>

        <Seccion titulo="Cambios en esta política">
          <p>
            Si actualizamos esta política, publicaremos la nueva versión en esta
            misma página con la fecha de modificación correspondiente.
          </p>
        </Seccion>
      </div>

      <div className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50 p-5 text-center dark:border-indigo-900/50 dark:bg-indigo-950/30">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          ¿Tienes alguna pregunta o quieres ejercer tus derechos?
        </p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
          Escríbenos a Erick Gaitan, responsable del sitio.
        </p>
        {/* El correo queda oculto: el enlace abre el cliente de correo del visitante. */}
        <a
          href={correo('Consulta sobre privacidad')}
          className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          ✉️ Enviar correo a Erick Gaitan
        </a>
      </div>
    </main>
  );
}
