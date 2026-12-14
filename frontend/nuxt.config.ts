// Dónde corre el backend (FastAPI). Se lee del .env de la raíz.
const backend = process.env.BACKEND_URL || 'http://localhost:8000'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },

  // La app corre solo en el navegador (SPA): todos los datos vienen de la API.
  ssr: false,

  app: {
    head: {
      title: 'Catálogo de juegos',
      htmlAttrs: { lang: 'es' },
      // Fraunces (títulos) e Inter (texto). Si no cargan, se usan Georgia y la fuente del sistema.
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Inter:wght@400;500;600&display=swap' },
      ],
    },
  },

  css: ['~/assets/estilos.css'],

  // Nuxt reenvía /api y /uploads al backend: el navegador ve un solo origen
  // (no hace falta CORS) y las URLs /uploads/... de las imágenes funcionan igual.
  routeRules: {
    '/api/**': { proxy: `${backend}/api/**` },
    '/uploads/**': { proxy: `${backend}/uploads/**` },
  },
})
