export interface CategoriaInfo {
  nombre: string;
  corto: string;
  icono: string;
}

/**
 * Fuente única de verdad para los rubros de la guía. El orden de este objeto
 * es el que se muestra en el formulario de publicación.
 */
export const CATEGORIAS: Record<string, CategoriaInfo> = {
  tiendas: {
    nombre: 'Tiendas & Misceláneas',
    corto: 'Tiendas',
    icono: '🛒',
  },
  restaurantes: {
    nombre: 'Gastronomía & Restaurantes',
    corto: 'Gastronomía',
    icono: '🍞',
  },
  ferreterias: {
    nombre: 'Ferreterías & Construcción',
    corto: 'Ferreterías',
    icono: '🔨',
  },
  farmacias: {
    nombre: 'Farmacias & Botiquines',
    corto: 'Farmacias',
    icono: '💊',
  },
  ropa: {
    nombre: 'Almacenes de Ropa & Calzado',
    corto: 'Ropa',
    icono: '👕',
  },
  mecanicos: {
    nombre: 'Mecánicos & Talleres',
    corto: 'Mecánicos',
    icono: '🔧',
  },
  salud: {
    nombre: 'Salud & Clínicas',
    corto: 'Salud',
    icono: '⚕️',
  },
  belleza: {
    nombre: 'Belleza & Barberías',
    corto: 'Belleza',
    icono: '💇',
  },
  servicios: {
    nombre: 'Servicios & Oficios',
    corto: 'Servicios',
    icono: '🧰',
  },
  mascotas: {
    nombre: 'Veterinarias & Mascotas',
    corto: 'Mascotas',
    icono: '🐾',
  },
  tecnologia: {
    nombre: 'Tecnología & Celulares',
    corto: 'Tecnología',
    icono: '📱',
  },
  gasolineras: {
    nombre: 'Gasolineras & Estaciones de Servicio',
    corto: 'Gasolineras',
    icono: '⛽',
  },
};

export function infoCategoria(slug: string): CategoriaInfo {
  return CATEGORIAS[slug] ?? { nombre: slug, corto: slug, icono: '🏢' };
}
