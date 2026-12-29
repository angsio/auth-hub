import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  server: {
    port: 5175,
    cors: false,
    proxy: { '/auth': 'http://localhost:5002' },
  },
  plugins: [react(), tailwindcss()],
})
