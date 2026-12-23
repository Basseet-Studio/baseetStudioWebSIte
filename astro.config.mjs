import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'
import sitemap from '@astrojs/sitemap'
import cloudPlaygroundDev from './src/integrations/cloud-playground-dev'

const LOCALES = ['en', 'ar', 'ur', 'hi', 'fil', 'ms', 'ta', 'zh']

export default defineConfig({
  site: 'https://baseetstudio.com',
  integrations: [
    tailwind(),
    sitemap({
      // Hidden pages stay in the repo but out of the sitemap.
      filter: (page) => !page.includes('bd-railway-automated-timetable'),
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en-AE',
          ar: 'ar-AE',
          ur: 'ur-PK',
          hi: 'hi-IN',
          fil: 'fil-PH',
          ms: 'ms-MY',
          ta: 'ta-MY',
          zh: 'zh-Hans',
        },
      },
    }),
    cloudPlaygroundDev(),
  ],
  output: 'static',
  build: { assets: 'assets' },
  i18n: {
    defaultLocale: 'en',
    locales: LOCALES,
    routing: {
      prefixDefaultLocale: false,
    },
  },
  redirects: {
    '/projects/zaryn': '/projects/invexo/',
    '/projects/zaryn/features': '/projects/invexo/features/',
    '/projects/zaryn/demo': '/projects/invexo/demo/',
    '/projects/zaryn/terms': '/projects/invexo/terms/',
    '/projects/baseetims': '/projects/invexo/',
    '/projects/baseetims/features': '/projects/invexo/features/',
    '/projects/baseetims/demo': '/projects/invexo/demo/',
    '/projects/baseetims/terms': '/projects/invexo/terms/',
    '/projects/deshikitchen': '/projects/ordelo/',
    '/projects/deshikitchen/features': '/projects/ordelo/features/',
    '/projects/deshikitchen/demo': '/projects/ordelo/demo/',
    '/projects/deshikitchen/terms': '/projects/ordelo/terms/',
    '/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
    '/ar/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
    '/ur/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
    '/hi/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
    '/fil/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
    '/ms/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
    '/ta/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
    '/zh/projects/zyrn/demo': 'https://zyrin-demo.baseetstudio.com/',
  },
})
