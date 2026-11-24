// Builds the tNotice inbox (tnotice.html, the receiving side of MNP's tNotice channel) on its own, into tnotice/dist,
// so tools/lock.mjs can pack it:
//   npx vite build -c vite.tnotice.config.ts && node tools/lock.mjs <pw> <out.html> teams/tnotice "tNotice Inbox"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { outDir: 'tnotice/dist', emptyOutDir: true, assetsInlineLimit: 100_000_000, rollupOptions: { input: 'tnotice.html' } },
})
