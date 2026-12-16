import Link from 'next/link';
import { InstallAppButton } from './InstallPrompt';

export default function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-100 mt-20">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-gray-500 sm:flex-row sm:px-6">
        
        {/* Información de Derechos */}
        <div className="text-center sm:text-left">
          <p className="font-semibold text-gray-700">GuíaVecinal 🏙️</p>
          <p className="text-xs mt-0.5">
            &copy; {anioActual} — Espacio de construcción comunitaria y transparencia comercial.
          </p>
          <p className="text-xs mt-0.5 text-gray-500">
            Diseño y desarrollo: <span className="font-semibold text-gray-700">Erick Gaitan</span>
          </p>
        </div>

        {/* Enlaces Rápidos de Navegación y Legalidad */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
          <Link href="/" className="hover:text-indigo-600 transition-colors">
            Inicio
          </Link>
          <Link href="/resenas" className="hover:text-indigo-600 transition-colors">
            Reseñas publicadas
          </Link>
          <Link href="/login" className="hover:text-indigo-600 transition-colors">
            Portal Comercios
          </Link>
          <Link href="/contacto" className="hover:text-indigo-600 transition-colors">
            Verificar mi Negocio
          </Link>
          <Link href="/privacidad" className="hover:text-indigo-600 transition-colors">
            Privacidad
          </Link>
          <Link href="/eliminar-datos" className="hover:text-indigo-600 transition-colors">
            Eliminar mis datos
          </Link>
          <InstallAppButton />
          <span className="text-gray-300 hidden sm:inline">|</span>
          <span className="text-gray-400 italic">
            Las reseñas expresadas son responsabilidad exclusiva de sus autores.
          </span>
        </div>

      </div>
    </footer>
  );
}
