import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'src',
  base: './',
  publicDir: '../public',
  build: {
    outDir: '../dist/client',
    emptyOutDir: true,
    rollupOptions: {output:{entryFileNames:'assets/serving.js',assetFileNames:'assets/[name][extname]'}},
  },
  plugins: [react()],
})
