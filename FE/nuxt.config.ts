import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const routes = JSON.parse(readFileSync(fileURLToPath(new URL('./content/routes.json', import.meta.url)), 'utf8')) as string[]

export default defineNuxtConfig({
  compatibilityDate: '2026-12-07',
  modules: ['@nuxt/eslint'],
  css: ['~/assets/css/site.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    },
  },
  nitro: {
    prerender: {
      routes,
      crawlLinks: false,
      failOnError: true,
    },
  },
})
