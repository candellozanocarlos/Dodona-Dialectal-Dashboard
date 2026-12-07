import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Versión pública (`vite build --mode publico`): no copia public/, de modo que nada de las autopsias (fotografías y
// facsímiles) puede llegar a dist; sus datos y su pestaña tampoco entran (chapters.js y Frontera.jsx).
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  publicDir: mode === 'publico' ? false : 'public',
  // Rutas relativas: el build funciona igual en la raíz de un dominio que en una subcarpeta de una web institucional.
  base: './',
  define: { __FECHA_COMPILACION__: JSON.stringify(new Date().toISOString()) },
  // Dos páginas con el mismo código: el atlas en español (index.html) y en inglés (en/index.html).
  // La memoria de traducción (src/i18n/en.json, unos 650 kB) es un solo archivo que solo carga la página inglesa: el
  // límite del aviso de tamaño se sube para que no salte por ella.
  build: { rollupOptions: { input: { es: 'index.html', en: 'en/index.html' } }, chunkSizeWarningLimit: 800 },
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
}))
