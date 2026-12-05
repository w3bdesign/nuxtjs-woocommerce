import tailwindcss from "@tailwindcss/vite";

const graphqlURL = process.env.PUBLIC_GRAPHQL_URL ?? "";
const imageHost = (() => {
  try {
    return new URL(graphqlURL).hostname;
  } catch {
    return undefined;
  }
})();

export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: true },

  modules: [
    "@pinia/nuxt",
    "pinia-plugin-persistedstate/nuxt",
    "@nuxtjs/apollo",
    "@nuxtjs/algolia",
    "@nuxt/fonts",
    "@nuxt/icon",
    "@nuxt/image",
    "@nuxt/eslint",
  ],

  css: ["~/assets/css/main.css"],

  nitro: {
    // sanitize-html is CommonJS but require()s the ESM-only htmlparser2. Bundling it lets Rollup turn those
    // require() calls into imports at build time; left external, Vercel's runtime throws ERR_REQUIRE_ESM.
    externals: { inline: ["sanitize-html"] },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  experimental: {
    viewTransition: true,
    typedPages: true,
  },

  runtimeConfig: {
    public: {
      graphqlURL,
      indexName: process.env.PUBLIC_ALGOLIA_INDEX_NAME ?? "",
      placeholderImage: process.env.PUBLIC_PLACEHOLDER_SMALL_IMAGE_URL ?? "",
      currencyLocale: process.env.PUBLIC_CURRENCY_LOCALE ?? "nb-NO",
      currency: process.env.PUBLIC_CURRENCY ?? "NOK",
    },
  },

  app: {
    head: {
      titleTemplate: "%s · Nuxt WooCommerce",
      htmlAttrs: { lang: "en" },
      meta: [
        { name: "description", content: "A headless WooCommerce storefront built with Nuxt 4 and Vue 3." },
        { name: "theme-color", content: "#f4f6f8" },
      ],
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },

  fonts: {
    families: [
      { name: "Bricolage Grotesque", provider: "google", weights: ["400 800"] },
      { name: "Schibsted Grotesk", provider: "google", weights: ["400 700"] },
    ],
  },

  icon: {
    serverBundle: { collections: ["lucide"] },
  },

  image: {
    domains: imageHost ? [imageHost] : [],
  },

  algolia: {
    apiKey: process.env.ALGOLIA_SEARCH_API_KEY,
    applicationId: process.env.ALGOLIA_APPLICATION_ID,
    instantSearch: true,
  },

  apollo: {
    proxyCookies: false,
    clients: {
      default: {
        // SSR talks to WooGraphQL directly; the browser goes through the
        // same-origin proxy in server/api/graphql.post.ts (no CORS needed).
        httpEndpoint: graphqlURL,
        browserHttpEndpoint: "/api/graphql",
        // WooGraphQL session: sent as `woocommerce-session: Session <token>`,
        // stored by app/plugins/woo-session.client.ts.
        authType: "Session",
        authHeader: "woocommerce-session",
        tokenStorage: "cookie",
        tokenName: "woocommerce-session",
      },
    },
  },

  typescript: {
    strict: true,
    tsConfig: {
      // Fail type checking on unknown components and directives in templates.
      vueCompilerOptions: { checkUnknownComponents: true, checkUnknownDirectives: true },
    },
  },
});
