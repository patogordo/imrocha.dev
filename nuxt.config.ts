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
  // Google Analytics (stream G-6H4E6L701X) and Microsoft Clarity, only on the published site
  $production: {
    app: {
      head: {
        script: [
          { src: "https://www.googletagmanager.com/gtm.js?id=GTM-TP8CM8DS", async: true },
          { innerHTML: "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date())" },
          {
            innerHTML:
              '(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","znegdhnxxi")',
          },
        ],
      },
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
  hooks: {
    // Nuxt Content keeps only the components used in a post: the editor previews all of them
    "components:extend"(components) {
      for (const component of components) {
        if (component.filePath.includes("/components/content/")) component.global = true;
      }
    },
  },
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
          langs: [
            "ts", "js", "tsx", "vue", "html", "css", "scss", "json", "yaml", "ini", "xml", "md",
            "bash", "dockerfile", "sql", "graphql", "http", "diff", "python", "kotlin", "java", "php", "go",
          ],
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
