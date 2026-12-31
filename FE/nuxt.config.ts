import { readFileSync } from 'node:fs'

const categories = JSON.parse(readFileSync(new URL('./content/categories.json', import.meta.url), 'utf8')) as { slug: string }[]

export default defineNuxtConfig({
  compatibilityDate: '2026-12-07',
  modules: ['@nuxt/eslint'],
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      titleTemplate: '%s - Chau Nguyen JR Studio',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Chau Nguyen JR Studio' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Be+Vietnam+Pro:wght@300;400;500;600&display=swap' },
        { rel: 'icon', href: 'https://chaunguyenjrstudio.com/wp-content/uploads/2022/11/CN-2-50x50.png', sizes: '32x32' },
        { rel: 'icon', href: 'https://chaunguyenjrstudio.com/wp-content/uploads/2022/11/CN-2.png', sizes: '192x192' },
      ],
      // Runs before first paint: restores the saved theme and enables scroll-reveal styles.
      script: [{ innerHTML: '(function(){var d=document.documentElement;try{if(localStorage.getItem("cnjr-theme")==="light")d.setAttribute("data-theme","light")}catch(e){}d.classList.add("js")})()' }],
    },
  },
  nitro: {
    prerender: {
      // Albums and later listing pages are found by following links from these pages.
      routes: ['/', '/bang-gia/', '/albums/', ...categories.map(({ slug }) => `/category/${slug}/`)],
      crawlLinks: true,
      failOnError: true,
    },
  },
})
