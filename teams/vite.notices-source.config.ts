// Builds "Notice on Platform" (notices-source.html, the grouped-by-source proposal, 2026-12-03) on its own, into
// notices-source/dist, so tools/lock.mjs can pack it:
//   npx vite build -c vite.notices-source.config.ts && node tools/lock.mjs <pw> <out.html> teams/notices-source "Notice on Platform"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'notices-source/dist', emptyOutDir: true, assetsInlineLimit: 100_000_000, rollupOptions: { input: 'notices-source.html' } },
})
