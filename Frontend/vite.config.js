import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Same-origin /api in dev, matching the Vercel rewrite in production
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
