import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Logotipo / Nombre del Sitio */}
        <Link href="/" className="group flex shrink-0 items-center gap-2">
          <span className="text-2xl" role="img" aria-hidden="true">🏙️</span>
          <span className="text-sm font-extrabold tracking-tight text-gray-900 transition-colors group-hover:text-indigo-600 sm:text-base">
            GuíaVecinal
          </span>
        </Link>

        {/* Enlaces de Navegación */}
        <div className="flex items-center gap-2 sm:gap-6">
          <Link
            href="/resenas"
            className="whitespace-nowrap text-xs font-semibold text-gray-600 transition-colors hover:text-indigo-600 sm:text-sm"
          >
           Reseñas
          </Link>

          <Link 
            href="/login" 
            className="hidden items-center gap-1.5 text-sm font-semibold text-gray-600 transition-colors hover:text-indigo-600 sm:flex"
          >
            <span role="img" aria-hidden="true">💼</span>
            <span>Portal</span> Comercios
          </Link>

          <Link 
            href="/reportar" 
            className="whitespace-nowrap rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-indigo-700 sm:px-4 sm:text-sm"
          >
            ⭐ <span className="sm:hidden">Reseña</span>
            <span className="hidden sm:inline">Escribir una Reseña</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
