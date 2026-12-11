// Builds the Notices inbox (notices.html, the receiving side of Message Center's Notices channel) on its own, into notices/dist,
// so tools/lock.mjs can pack it:
//   npx vite build -c vite.notices.config.ts && node tools/lock.mjs <pw> <out.html> teams/notices "Notices"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'notices/dist', emptyOutDir: true, assetsInlineLimit: 100_000_000, rollupOptions: { input: 'notices.html' } },
})
