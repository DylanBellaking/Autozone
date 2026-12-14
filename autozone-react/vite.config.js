import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// En desarrollo (npm run dev) las llamadas a /api se redirigen al backend Spring Boot.
// Así el navegador ve un solo origen (como en Docker con Nginx) y la cookie del refresh token funciona.
// eslint-disable-next-line no-undef
const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
})
