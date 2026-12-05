# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Headless WooCommerce storefront: Nuxt 4 (`app/` directory, SSR), Vue 3.5 `<script setup lang="ts">`, strict TypeScript, Tailwind CSS v4, Apollo against a WPGraphQL + WooGraphQL backend, Pinia, Algolia search. Node 24+, pnpm.

## Commands

```sh
pnpm install && pnpm nuxt prepare   # .npmrc sets ignore-scripts, so postinstall's `nuxt prepare` does not run on its own
pnpm dev                            # http://localhost:3000
pnpm typecheck                      # nuxt typecheck (vue-tsc, strict); fails on unknown components/directives.
                                    # Not `vue-tsc --noEmit`: the root tsconfig only has project references, so that checks nothing.
pnpm lint                           # ESLint flat config via @nuxt/eslint, --max-warnings 0
pnpm test                           # Vitest unit tests in tests/unit (Node, no Nuxt, no network); pnpm test:watch to rerun on save
pnpm build && pnpm preview          # production build in .output/
pnpm test:e2e                       # Playwright, desktop + Pixel 7 projects
pnpm test:e2e -g "home renders"     # single test by title
pnpm test:e2e --project=desktop     # single device project
```

Locally Playwright reuses a running `pnpm dev` (or starts one). With `CI` set it serves `.output/server/index.mjs`, building first if it is missing. The e2e tests run against the **live** backend in `.env` (`PUBLIC_GRAPHQL_URL`) and must never place an order. Playwright ignores `tests/unit/`.

Unit tests (`tests/unit/*.test.ts`) cover pure logic: price parsing and formatting (`app/utils/price.ts`) and the `/products` filters (`app/utils/productFilters.ts`, `app/composables/useProductFilters.ts`). They run in plain Node without booting Nuxt, so any file they load must import what it uses explicitly (from `vue` or by path, `~` is aliased to `app/` in `vitest.config.ts`) instead of relying on auto-imports. Put new filter or price logic in those pure modules so it can be tested the same way.

CI (`.github/workflows/ci.yml`) runs typecheck, lint, unit tests, build, then e2e on the build artifact. CodeQL and SonarCloud also scan PRs, and their findings get raised as review issues, so avoid regex-based HTML stripping and regexes that can backtrack.

## Architecture

**Data fetching.** All reads go through `useWooQuery` in `app/composables/useCatalog.ts`: `useAsyncData` wrapping `client.query` with `fetchPolicy: "no-cache"` and a `select` mapper. The query runs on the server during SSR and its result hydrates from the Nuxt payload, so Apollo's cache is effectively unused. Transform data (including sanitizing) inside `select` so server and client render the same values. GraphQL documents are `gql` strings in `app/graphql/` (`queries.ts`, `mutations.ts`, shared `fragments.ts`). Types are hand-written in `app/types/woo.ts`; there is no codegen, so keep them in sync with query fields.

**WooCommerce session (cart identity).** WooGraphQL identifies the cart by a JWT in the `woocommerce-session` header. Three pieces cooperate:
- `nuxt.config.ts` `apollo`: SSR posts straight to `PUBLIC_GRAPHQL_URL`; the browser posts to `/api/graphql` (`browserHttpEndpoint`). The token is sent from the `woocommerce-session` cookie as `woocommerce-session: Session <token>`.
- `server/api/graphql.post.ts`: same-origin proxy (so WordPress needs no CORS headers). It forwards the body and session header upstream and relays the refreshed token back.
- `app/plugins/woo-session.client.ts`: Apollo afterware that writes any new token from response headers into the cookie.

**Cart.** `app/stores/cart.ts` is a Pinia setup store, persisted to localStorage (`items`, `totals` only). Every mutation returns the full cart and is applied with `apply()`; there are no optimistic updates. `app/plugins/cart.client.ts` re-fetches the server cart on `app:mounted`. The cart drawer is rendered inside `<ClientOnly>` in `app/layouts/default.vue`, because cart state only exists on the client.

**Checkout.** `CheckoutForm.vue` (vee-validate + Yup) → `useCheckout().placeOrder()`, a Cash-on-Delivery `checkout` mutation that uses billing as shipping. On success it resets the cart and navigates to `/success?order=…`.

**HTML from WooCommerce.** Descriptions are HTML from the store admin:
- For `v-html`, use `sanitizeHtml()` (`app/utils/sanitize.ts`, `sanitize-html` allowlist; no DOM, identical in SSR and the browser). Call it in the data layer (see `useProduct`), not in templates, so the server-sanitized string is what hydrates.
- For plain text (meta descriptions, comparisons), use `stripHtml()` (`app/utils/html.ts`). It streams the HTML through htmlparser2 with entity decoding, skipping `<script>`/`<style>`.
- Never add jsdom (or `isomorphic-dompurify`) to the server: its dependencies `require()` ES modules, and Vercel's runtime throws `ERR_REQUIRE_ESM`, which 500s every SSR page. `sanitize-html` is listed in `nitro.externals.inline` for the same reason (it is CommonJS and requires the ESM-only htmlparser2). To check a build, run the server with `node --no-experimental-require-module .output/server/index.mjs`.

**Components and auto-imports.** Components, composables, `app/utils/*` and stores are auto-imported. Component names are prefixed by folder (`components/Base/BaseButton.vue` → `<BaseButton>`). `CheckoutField` takes the autofill token as an `autofill` prop and forwards it as `autocomplete`. Passing `autocomplete` to a custom component makes Sonar flag it.

## Design system

The visual language is specified in `DESIGN.md` (machine-readable copy in `.impeccable/design.json`), and the product brief is in `PRODUCT.md`. Every colour, font, type size, radius and easing curve is a Tailwind v4 `@theme` token in `app/assets/css/main.css`; dark mode redefines the tokens under `prefers-color-scheme`. Use token utilities (`bg-paper`, `text-ink-2`, `text-title`, `rounded-xs` …), not raw values. The `impeccable` skill and agents in `.claude/` are the intended tools for design work.

## Backend compatibility

Product and category pages look items up by slug (`idType: SLUG`). The README lists the WordPress/WooGraphQL plugin versions it has been tested with; GraphQL errors such as "cart undefined" usually mean a mismatched WooGraphQL version.
