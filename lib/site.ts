// URL pública del sitio — única fuente para sitemap, robots y metadata.
// En producción definí NEXT_PUBLIC_SITE_URL (ej. https://hotellibi.com); sin eso usa el dominio actual.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://hotellibi.vercel.app').replace(/\/+$/, '')

/** Páginas indexables. Sumá acá toda ruta pública nueva. */
export const PUBLIC_ROUTES = ['/', '/preguntas-frecuentes', '/legal'] as const
