// @ts-check
import vue from '@astrojs/vue'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://infinitimarretta.com.br',
  integrations: [vue()],
  // O three.js passa do limite padrão, mas só carrega na home, depois da página.
  vite: { build: { chunkSizeWarningLimit: 700 } }
})
