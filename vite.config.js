import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages serves project sites from /<repository-name>/.
  base: '/almoalem-alwasfi-beedak/',
  build: { chunkSizeWarningLimit: 800 },
})
