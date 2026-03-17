import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 8001, // You can specify the port you want to use
    allowedHosts: [
      "visual-indicated-acknowledge-similarly.trycloudflare.com"
    ],
  },
})
