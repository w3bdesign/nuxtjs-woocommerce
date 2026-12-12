# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: frontend developers evaluating or cloning an open-source headless WooCommerce starter built on Nuxt 4 / Vue 3. They judge it in minutes by browsing the live demo, then read the code. Secondary: the shoppers of whatever store a developer builds from it. The demo must behave like a real shop for them, from browsing through to checkout.

## Product Purpose
Nuxt WooCommerce is a reference storefront. It shows a complete, production-shaped flow on a WooCommerce + WPGraphQL backend: product listing, categories, product detail (simple and variable products), cart, Cash-on-Delivery checkout, and Algolia search. It succeeds when a developer trusts it enough to fork it, and when the storefront still holds up after they swap in their own brand and catalog.

## Positioning
An open-source, fully working Nuxt 4 + WooGraphQL storefront that uses current Vue 3 idioms and a real backend, not mocked data.

## Operating Context
- Data comes from a live WPGraphQL/WooGraphQL endpoint (demo: swewoocommerce.dfweb.no). The cart session is carried in the `woocommerce-session` header.
- Search runs through Algolia, which the wp-algolia-woo-indexer plugin feeds.
- The demo store is Norwegian, priced in NOK with the nb-NO locale; currency and locale are runtime-configurable.
- The demo catalog is tiny (currently one simple product, a few categories), so every layout must hold up with 0, 1 or many products.

## Capabilities and Constraints
- Simple and variable products, stock status, sale prices.
- The cart lets shoppers add items, change quantity and remove items, and it is persisted client-side.
- Checkout supports Cash on Delivery only.
- The stack is fixed: Nuxt 4, Vue 3, Pinia, Apollo Client 4, Tailwind CSS, Algolia InstantSearch. pnpm, Node 26.
- The brand layer must stay thin and easy to re-skin through tokens.

## Brand Commitments
- The name is "Nuxt WooCommerce" and stays as the wordmark.
- There are no other binding brand assets. The brand is deliberately neutral so adopters can replace it.

## Evidence on Hand
- Real catalog data from the demo endpoint and three hero photographs in `public/images/Hero*.jpg`.
- No testimonials, customers, reviews, ratings, press or sales figures exist. Do not invent any.

## Product Principles
1. A working flow beats a pretty mock: every visible control does what it says against the real backend.
2. Fork-friendly: the brand lives in tokens and copy, and components stay generic.
3. Honest with thin data: empty and single-item states are designed states, not accidents.
4. Shows modern Vue/Nuxt practice: the code is part of what's being shown.

## Accessibility & Inclusion
Meet WCAG 2.2 AA: keyboard-operable menu, cart drawer and forms, visible focus, labelled inputs, sufficient contrast, and reduced-motion support.
