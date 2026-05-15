// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },

  modules: [
    '@nuxt/eslint',
    '@nuxt/icon',
    '@nuxtjs/device',
    '@nuxtjs/seo',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
  ],

  i18n: {
    locales: [
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
      { code: 'bn', language: 'bn', name: 'বাংলা', file: 'bn.json' },
    ],
    defaultLocale: 'bn',
    strategy: 'no_prefix',
    langDir: '.',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_locale',
      cookieMaxAge: 60 * 60 * 24 * 365,
      redirectOn: 'root',
    },
  },

  imports: {
    autoImport: true,
  },

  app: {
    head: {
      titleTemplate: '%s',
      link: [
        { rel: 'manifest', href: '/manifest.json' },
        { rel: 'apple-touch-icon', href: '/icons/icon-192x192.png' },
        { rel: 'icon', type: 'image/webp', href: '/og-image.webp' },
      ],
      meta: [{ name: 'theme-color', content: '#000000' }],
    },
  },
});
