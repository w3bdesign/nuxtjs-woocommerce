[![CI](https://github.com/w3bdesign/nuxtjs-woocommerce/actions/workflows/ci.yml/badge.svg)](https://github.com/w3bdesign/nuxtjs-woocommerce/actions/workflows/ci.yml)
[![Codacy Badge](https://api.codacy.com/project/badge/Grade/1835e693354349ffaa703c0bbaf2b52b)](https://app.codacy.com/gh/w3bdesign/nuxtjs-woocommerce?utm_source=github.com&utm_medium=referral&utm_content=w3bdesign/nuxtjs-woocommerce&utm_campaign=Badge_Grade)
[![CodeFactor](https://www.codefactor.io/repository/github/w3bdesign/nuxtjs-woocommerce/badge)](https://www.codefactor.io/repository/github/w3bdesign/nuxtjs-woocommerce)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=w3bdesign_nuxtjs-woocommerce&metric=alert_status)](https://sonarcloud.io/dashboard?id=w3bdesign_nuxtjs-woocommerce)

# Nuxt 4 Ecommerce site with WooCommerce backend

A headless WooCommerce storefront built with Nuxt 4, Vue 3.5, TypeScript and Tailwind CSS v4.

![Home page on desktop: logo and menu, a large photo with a black caption bar, and the product grid](docs/screenshots/home-desktop.png)

<p>
  <img src="docs/screenshots/product-desktop.png" alt="Product page on desktop with price, stock status, quantity stepper and Add to cart button" width="72%" />
  <img src="docs/screenshots/home-mobile.png" alt="Home page on a phone" width="25%" />
</p>

## Table Of Contents (TOC)

- [Features](#features)
- [Installation](#installation)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Design system](#design-system)
- [Continuous integration](#continuous-integration)
- [Troubleshooting](#troubleshooting)

## Features

- Nuxt 4 (`app/` directory) with server-side rendering and View Transitions between pages
- Vue 3.5 with `<script setup lang="ts">`: type-based `defineProps` with reactive props destructure, `defineModel`, `useTemplateRef`, `useId`
- Strict TypeScript, checked with `pnpm typecheck` (vue-tsc), which fails on unknown components in templates
- Tailwind CSS v4 with a CSS-first `@theme`: re-skin the whole store from the tokens in `app/assets/css/main.css`
- Editorial design with light and dark mode, self-hosted fonts via `@nuxt/fonts`, and icons via `@nuxt/icon` (Lucide)
- Apollo Client 4 with a Nuxt plugin and one WooCommerce session cookie; cart mutations return the updated cart directly
- Same-origin GraphQL proxy (`server/api/graphql.post.ts`), so the store works without CORS headers on the WordPress side
- Pinia setup store with `pinia-plugin-persistedstate`, so the cart survives reloads
- Simple and variable products, stock status, and sale prices
- Slide-over cart built on the native `<dialog>` element
- Product filters on `/products`: category, max price, size and colour, plus sorting
- Cash-on-delivery checkout with vee-validate and Yup
- Keyboard-accessible header suggestions and paginated search via Algolia or WooCommerce GraphQL
- Server-rendered product offers and breadcrumbs via `nuxt-schema-org`
- XML sitemap at `/sitemap.xml` via `@nuxtjs/sitemap`. Catalog URLs are cached for one hour. Static pages remain available when WooCommerce is offline.
- Performance and hydration diagnostics via the Hints tab in Nuxt DevTools (`@nuxt/hints`)
- ESLint (`@nuxt/eslint`), Playwright end-to-end tests, and a GitHub Actions pull-request gate (lint, typecheck, build, e2e)

## Installation

1.  Install and activate the following required plugins, in your WordPress plugin directory:

- [woocommerce](https://wordpress.org/plugins/woocommerce) Ecommerce for WordPress.
- [wp-graphql](https://wordpress.org/plugins/wp-graphql) Exposes GraphQL for WordPress.
- [wp-graphql-woocommerce](https://github.com/wp-graphql/wp-graphql-woocommerce) Adds WooCommerce functionality to a WPGraphQL schema. Currently only confirmed to be working with version 0.62 of this plugin.
- [wp-algolia-woo-indexer](https://github.com/w3bdesign/wp-algolia-woo-indexer) Sends WooCommerce products to Algolia. Only required for Algolia search.

The product filters read the WooCommerce attributes `pa_size` and `pa_color` (Products → Attributes, with slugs `size` and `color`). Create both attributes, even if no product uses them yet: without them WPGraphQL has no `allPaSizes` / `allPaColors` fields and the `/products` query fails.

Optional plugin:

- [headless-wordpress](https://github.com/w3bdesign/headless-wp) Disables the frontend so only the backend is accessible.
- [wp-graphql-cors](https://github.com/funkhaus/wp-graphql-cors) Not needed for this storefront, since browser requests go through the built-in proxy at `/api/graphql`. Only install it if other clients call the GraphQL endpoint directly from a browser.

The current release has been tested and is confirmed working with the following plugin versions:

- WordPress version 6.6.2
- WooCommerce version 7.4.0
- WP GraphQL version 1.13.8
- WooGraphQL version 0.12.0
- WPGraphQL CORS version 2.1

2.  Make sure WooCommerce has some products already or import some sample products

    The WooCommerce sample products CSV file is available at `wp-content/plugins/woocommerce/sample-data/sample_products.csv`

    Import the products at `WP Dashboard > Tools > Import > WooCommerce products(CSV)`

3.  Clone or fork the repo, copy `.env.example` to `.env` and fill in the values (see [Environment variables](#environment-variables)), or set them in the configuration UI of your hosting provider

4.  Install with `pnpm install` (Node 26+), then start the server with `pnpm dev`

5.  Enable the COD (Cash on Delivery) payment method in WooCommerce

6.  Add a product to the cart

7.  Proceed to checkout

8.  Fill in your details and place the order

## Environment variables

| Variable | Description |
| --- | --- |
| `NUXT_PUBLIC_SITE_URL` | Public storefront origin for structured data and sitemap URLs, e.g. `https://shop.example.com`. Set this in production. Leave blank locally to use the request origin. |
| `PUBLIC_GRAPHQL_URL` | WPGraphQL endpoint, e.g. `https://example.com/graphql`. Its host is also allowed for `@nuxt/image`. |
| `PUBLIC_CURRENCY` | ISO currency code used to format prices (default `NOK`) |
| `PUBLIC_CURRENCY_LOCALE` | Locale used to format prices (default `nb-NO`) |
| `PUBLIC_PLACEHOLDER_SMALL_IMAGE_URL` | Image shown when a product has no image |
| `PUBLIC_ALGOLIA_INDEX_NAME` | Algolia index filled by `wp-algolia-woo-indexer` |
| `ALGOLIA_APPLICATION_ID` | Algolia application ID |
| `ALGOLIA_SEARCH_API_KEY` | Algolia **search-only** API key (it is sent to the browser) |

Search uses WooCommerce GraphQL if either Algolia credential is missing at build time. To enable Algolia, set both credentials and the index name before rebuilding. If a configured provider fails, the search page shows an error and lets shoppers retry.

### Search and product URLs

The header shows up to five suggestions. Use the arrow keys to move between them, Enter to follow a suggestion or submit the search, and Escape to close. The full results page loads 24 products at a time. It uses the native `useAlgoliaSearch` composable for Algolia and cursor pagination for WooCommerce.

For Algolia, keep `product_name`, image and price fields enabled in the indexer. To include the exact WordPress slug in each record, copy [nuxt-algolia-slugs.php](wordpress/nuxt-algolia-slugs.php) into `wp-content/mu-plugins/` on the WooCommerce site. Use a version of WP Algolia Woo Indexer that supports the `algowoo_product_record` filter. Run **Send products to Algolia** and check that records contain `product_slug`.

For older records, the storefront looks up missing slugs by WooCommerce product ID in one GraphQL request per result page. It skips deleted products and keeps the order returned by Algolia.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server on http://localhost:3000 |
| `pnpm build` / `pnpm preview` | Build for production and serve the build locally |
| `pnpm typecheck` | Strict type check of `.ts` and `.vue` files with vue-tsc |
| `pnpm lint` / `pnpm lint:fix` | ESLint (flat config via `@nuxt/eslint`) |
| `pnpm format` | Prettier |
| `pnpm test` / `pnpm test:watch` | Vitest unit tests for price parsing and the product filters (no network needed) |
| `pnpm test:e2e` | Playwright tests on desktop and Pixel 7 using the live WooCommerce demo and simulated search responses. No orders are placed. |

## Project structure

```
app/
  assets/css/main.css   Tailwind v4 @theme tokens (colours, type, motion) and base styles
  components/           Base, Layout, Cart, Product, Home and Checkout components
  composables/          useProducts, useProduct, useCategories, useCheckout, usePrice, useToast …
  graphql/              Queries, mutations and shared fragments
  pages/                File-based routes: /, /products, /product/[slug], /categories,
                        /category/[slug], /cart, /checkout, /success, /search
  plugins/              WooCommerce session afterware and cart bootstrap
  stores/cart.ts        Pinia cart store
  types/woo.ts          WooCommerce types
server/api/graphql.post.ts   Same-origin GraphQL proxy
tests/                  Playwright end-to-end tests (*.spec.ts)
tests/unit/             Vitest unit tests (*.test.ts)
```

## Design system

The look is documented in [DESIGN.md](DESIGN.md), with a machine-readable copy in `.impeccable/design.json`, and the product brief is in [PRODUCT.md](PRODUCT.md). Every colour, font, type size, radius and easing curve is a token in the `@theme` block of `app/assets/css/main.css`. Change the tokens and the whole store follows, including dark mode.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request to `master` or `develop` and on every push to `master`:

1. **Typecheck, lint & build**: `pnpm typecheck` (vue-tsc), `pnpm lint` (fails on any warning), `pnpm test` (Vitest unit tests) and `pnpm build`
2. **End-to-end**: Playwright against the production build

Add `PUBLIC_GRAPHQL_URL`, `PUBLIC_ALGOLIA_INDEX_NAME`, `ALGOLIA_APPLICATION_ID` and `ALGOLIA_SEARCH_API_KEY` as repository secrets. To block merging when types fail, mark **Typecheck, lint & build** as a required status check under _Settings → Branches → Branch protection rules_.

## Troubleshooting

### I am getting a cart undefined error or other GraphQL errors

Check that you are using the 0.12.0 version of the [wp-graphql-woocommerce](https://github.com/wp-graphql/wp-graphql-woocommerce) plugin

### I encounter a bug with add to cart

Try logging off wp-admin and try again.

### Product links 404

Product and category pages are looked up by slug (`/product/<slug>`, `/category/<slug>`). Make sure the WooGraphQL version you run supports `idType: SLUG`.
