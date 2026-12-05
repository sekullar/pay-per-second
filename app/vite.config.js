import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // ethers tek başına ~400 kB; tek parça JS (gzip ~190 kB) bu demo için kabul edilebilir.
  build: { chunkSizeWarningLimit: 700 },
})
