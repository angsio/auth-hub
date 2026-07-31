import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// In dev the auth API runs on 5002; proxying it here keeps the browser on one
// origin, exactly as nginx will in production.
export default defineConfig({
  server: {
    port: 5175,
    proxy: { '/auth': 'http://localhost:5002' },
  },
  plugins: [react(), tailwindcss()],
})
