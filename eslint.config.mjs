import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt(
  { ignores: [".claude/**", ".impeccable/**", "playwright-report/**", "test-results/**"] },
  {
    rules: {
      // WooCommerce descriptions are sanitized with DOMPurify (sanitizeHtml) before reaching v-html.
      "vue/no-v-html": "off",
      // Type-only optional props are intentionally `undefined` by default.
      "vue/require-default-prop": "off",
    },
  },
);
