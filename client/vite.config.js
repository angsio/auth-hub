import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// In dev the auth API runs on 5002; proxying it here keeps the browser on one
// origin, exactly as nginx will in production.
export default defineConfig({
  server: {
    port: 5175,
    // Vite answers CORS preflights itself by default, which swallows the
    // service's Access-Control-Allow-Credentials header and quietly breaks the
    // hub's cross-origin session check. Off, so the proxy passes them through —
    // nginx forwards them untouched in production.
    cors: false,
    proxy: { '/auth': 'http://localhost:5002' },
  },
  plugins: [react(), tailwindcss()],
})
