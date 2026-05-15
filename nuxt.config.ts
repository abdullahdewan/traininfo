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
    '@vite-pwa/nuxt',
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
        { rel: 'apple-touch-icon', href: '/icons/icon-192x192.png' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
      meta: [{ name: 'theme-color', content: '#000000' }],
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Train Info',
      short_name: 'Train Info',
      description: 'Train Info - A third-party Bangladesh Railway Time Table Platform',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      orientation: 'any',
      background_color: '#ffffff',
      theme_color: '#000000',
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
    },
    client: {
      installPrompt: true,
    },
    devOptions: {
      enabled: false,
    },
  },
});
