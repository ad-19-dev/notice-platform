// Builds the channel layout comparison (chlayout.html, 2026-12-04) on its own, into chlayout/dist, so tools/lock.mjs can pack it:
//   npx vite build -c vite.chlayout.config.ts && node tools/lock.mjs <pw> <out.html> teams/chlayout "<title>"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'chlayout/dist', emptyOutDir: true, assetsInlineLimit: 100_000_000, rollupOptions: { input: 'chlayout.html' } },
})
