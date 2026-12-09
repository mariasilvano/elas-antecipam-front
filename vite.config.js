import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// As chamadas para /api são repassadas para a API Spring
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.API_URL || 'http://localhost:8080',
    },
  },
})
