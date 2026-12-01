// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-09-27",
  ssr: false,
  app: {
    pageTransition: { name: "page", mode: "out-in" },
    head: {
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/logo.svg" },
        { rel: "icon", sizes: "48x48", href: "/favicon.ico" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      ],
      meta: [{ name: "theme-color", content: "#f6f2e8" }],
    },
  },
  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxt/icon",
    "@vueuse/nuxt",
    "@nuxtjs/i18n",
    "@nuxt/fonts",
    "@nuxt/image",
    "@formkit/auto-animate/nuxt",
    "@nuxt/content",
  ],
  // With the import map, a chunk keeps its name when only the CSS changes, but the old CSS is named inside it: who
  // had it cached would load both after a deploy
  experimental: { entryImportMap: false },
  // node:sqlite (Node 22.5+) instead of installing better-sqlite3
  content: {
    experimental: { sqliteConnector: "native" },
    build: {
      markdown: {
        highlight: {
          theme: "one-dark-pro",
          langs: ["ts", "js", "json", "bash", "vue", "dockerfile", "yaml"],
        },
      },
    },
  },
  icon: {
    customCollections: [{ prefix: "site", dir: "./assets/icons" }],
    clientBundle: {
      scan: true,
      includeCustomCollections: true,
      sizeLimitKb: 512,
    },
  },
  tailwindcss: {
    cssPath: ["~/assets/scss/tailwind.scss", { injectPosition: "first" }],
    configPath: "./tailwind.config.js",
    viewer: false,
  },
  fonts: {
    families: [
      { name: "Rethink Sans", provider: "google", weights: [400, 500, 600] },
      { name: "JetBrains Mono", provider: "google" },
    ],
  },
  i18n: {
    strategy: "no_prefix",
    detectBrowserLanguage: {
      fallbackLocale: "en",
    },
    langDir: "locales",
    locales: [
      {
        code: "en",
        name: "English",
        file: "en.json",
      },
      {
        code: "pt",
        name: "Português",
        file: "pt.json",
      },
    ],
    vueI18n: "config.ts",
  },
});
