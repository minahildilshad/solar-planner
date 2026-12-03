import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // While developing, any request starting with /api is forwarded to the
    // Express server. The browser thinks everything is one site, so we don't
    // need CORS settings.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
