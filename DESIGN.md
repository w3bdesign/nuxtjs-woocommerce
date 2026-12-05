---
name: Nuxt WooCommerce
description: A headless WooCommerce storefront with a plain, simple shop layout.
colors:
  paper: "oklch(1 0 0)"
  paper-2: "oklch(0.965 0.003 250)"
  ink: "oklch(0.19 0.02 265)"
  ink-2: "oklch(0.42 0.018 265)"
  line: "oklch(0.19 0.02 265 / 0.12)"
  line-strong: "oklch(0.19 0.02 265 / 0.28)"
  accent: "oklch(0.91 0.2 118)"
  accent-ink: "oklch(0.24 0.06 125)"
  danger: "oklch(0.52 0.19 25)"
  success: "oklch(0.5 0.13 150)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.6rem + 1.6vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.3rem + 0.9vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'ss01'"
  label:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
    fontFeature: "'ss01'"
  price:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    fontFeature: "'ss01', 'tnum'"
rounded:
  xs: "2px"
  sm: "4px"
  full: "9999px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "40px"
  grid-gap: "16px"
  grid-row: "40px"
  section: "80px"
  section-lg: "112px"
  shell-max: "90rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0 20px"
    height: "44px"
  button-primary-lg:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.xs}"
    padding: "0 28px"
    height: "56px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0 20px"
    height: "44px"
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0 20px"
    height: "44px"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "0 14px"
    height: "48px"
  chip-option:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "0 16px"
    height: "44px"
  chip-option-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  cart-count:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.full}"
    height: "24px"
  cart-count-empty:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink-2}"
  sale-tag:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  hero-caption:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "12px 24px"
  product-plate:
    backgroundColor: "{colors.paper-2}"
    rounded: "{rounded.xs}"
  cart-drawer:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    width: "28rem"
---

# Design System: Nuxt WooCommerce

## Overview

**Creative North Star: "The Plain Shop"**

The storefront is a simple, familiar shop: a white page, the logo on the left and the menu on the right, a short, swipeable row of photographs with a black caption bar on the home page, and products in a plain grid with the name and price centred under each image. It brings back the simplicity of the original Nuxt WooCommerce starter, while keeping the newer cart drawer, cart page and checkout. Near-black ink on white does almost all the work. One acid chartreuse is kept for a few small highlights: the cart count, the sale tag, the line just added to the cart, and the order-confirmed page.

Density is relaxed. Sections are separated by space, not by boxes or heavy rules. Depth is almost absent: surfaces are flat, corners are barely softened (2px), and the only lifted object is the slide-over cart drawer (and the toast that shares its layer). Motion is short and decisive: one expo-out curve, a 320ms base duration, a product image that morphs from grid plate to product page through View Transitions, and everything collapses to instant under reduced motion.

The brand layer is deliberately thin. Every colour, face, size and curve lives in one `@theme` block in `app/assets/css/main.css`, so a fork re-skins the store by editing tokens, not components.

**Key Characteristics:**
- Headings in Bricolage Grotesque at weight 700, normal width, moderate sizes.
- Schibsted Grotesk for every interface and body string; tabular numerals on every price.
- White and ink at roughly 95% of every screen; chartreuse only for small highlights.
- 1px hairlines at ink-12% for structure; cart and checkout keep a full-ink rule under their titles.
- Flat by default; one shadow (`lift`), reserved for overlays.
- Simple, predictable layouts: a full-width hero slider, then even product grids.

## Colors

A near-monochrome cool paper-and-ink palette with a single acid chartreuse that appears as a solid field, never as a tint or a text colour on paper.

### Primary
- **Acid Chartreuse** (accent): The one committed accent. Fills the cart count when the cart has items, sale percentage tags, the flash on a newly added cart line, the order-success panel, and text selection. It is a background only.
- **Chartreuse Ink** (accent-ink): Deep olive text set on chartreuse. Every chartreuse field uses this for its text, never ink-2 or white.

### Neutral
- **White** (paper): The page ground, the drawer surface, and the fill of inputs.
- **Paper Shade** (paper-2): Quiet secondary surface: empty image plates, the order summary panel, the empty cart count.
- **Index Ink** (ink): All primary text, primary buttons, selected option chips, the focus outline and the heading rules.
- **Pencil Grey** (ink-2): Secondary copy, nav links at rest, captions, breadcrumbs, counts and helper text.
- **Hairline** (line): 1px structural dividers: under the scrolled header, above the footer, around category boxes.
- **Strong Hairline** (line-strong): Control strokes: input and stepper borders, ghost buttons, unselected chips, the dashed empty-grid frame.

### Status
- **Brick** (danger): Field errors, the out-of-stock marker, error toasts, the checkout error notice.
- **Leaf** (success): The in-stock dot only.

In dark mode (`prefers-color-scheme: dark`) paper, ink, lines, status colours and the lift shadow are redefined to a deep ink ground with pale text; the chartreuse and its ink stay unchanged, because a solid chartreuse field reads on either ground.

### Named Rules
**The Highlighter Rule.** Chartreuse is a field, not a font colour. It fills a whole surface (plate, badge, tag, panel, selection) and its text is always accent-ink. It never sits under small grey text and never tints a border.

**The Four Fields Rule.** Chartreuse belongs to the cart count, the sale tag, the just-added flash and the success state. A new surface earns it only by being the single most important commercial moment on its screen.

## Typography

**Display Font:** Bricolage Grotesque (with ui-sans-serif, system-ui fallback), variable 400–800, loaded through @nuxt/fonts.
**Body Font:** Schibsted Grotesk (with ui-sans-serif, system-ui fallback), variable 400–700, stylistic set `ss01` on globally.

**Character:** A friendly grotesque for headings at normal width and moderate size, set against a sober newspaper sans. Nothing shouts.

### Hierarchy
- **Display** (700, fluid 32px to 48px, line-height 1.1, -0.02em): One per page: the Products / Categories / Cart / Checkout page titles, the success message.
- **Headline** (700, fluid 24px to 36px, line-height 1.15, -0.015em): Product names on the detail page, section heads ("Products" on home), empty-state statements, the search input.
- **Title** (700, fluid 18px to 22px, line-height 1.25, -0.01em): The home hero caption, checkout fieldset legends, the order summary head, large prices and the cart total.
- **Body** (400, 16px, line-height 1.5): Paragraph copy; long WooCommerce descriptions are capped at 65ch with line-height 1.65 in ink-2.
- **Label** (500, 14px): Buttons, nav links, form labels, grid product names and prices. No uppercase and no positive tracking anywhere in the system.
- **Small** (400–500, 12px): Captions, breadcrumbs, helper and error text, footer column labels, badge numerals.

Headings h1–h3 get `text-wrap: balance`; paragraphs get `text-wrap: pretty`. Every price and quantity carries tabular numerals (`.price`).

### Named Rules
**The Two Voices Rule.** Bricolage is for things you read from across the room (titles, names, statements); Schibsted is for everything you click, type or compare. Grid product names are Schibsted 16px semibold, centred above the price.

**The Tabular Price Rule.** Any number a shopper compares (price, total, quantity, count) uses tabular figures so columns of prices align like a catalogue.

## Layout

One shared shell: centred, max 90rem, side gutters of 16px, 24px from `sm`, 40px from `lg`. Every section aligns to it.

The home page is a full-width hero slider of photographs (4:3 on mobile, 16:9 at `sm`, a 26–30rem band from `md`) with a centred black caption bar holding the page's h1, followed by a "Products" section. Product grids are 2 columns on mobile, 3 at `md`, 4 at `xl`, with 16–32px column gaps and a 48px row gap. The grid is used at every catalogue size, even for a single product. Categories are a grid of bordered boxes (1, 2 or 3 columns).

Vertical rhythm is relaxed: about 64px between the hero and the products, 96px before the footer. The header is a sticky bar, 64px on mobile and 80px from `md`, that is transparent at rest and gains a hairline and an 85% backdrop blur once the page scrolls.

## Elevation & Depth

The system is flat. Hierarchy comes from scale, ink rules and the paper / paper-2 tonal step, not from shadows. Exactly one shadow token exists, and it marks things that float above the page in the top layer.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 24px 48px -12px oklch(0.19 0.02 265 / 0.22), 0 2px 6px oklch(0.19 0.02 265 / 0.08)`; dark: `0 24px 48px -12px oklch(0 0 0 / 0.6)`): The slide-over sheet (cart drawer and mobile menu) and toasts. Nothing in page flow.

The drawer's backdrop is ink at 35% opacity, fading over the base duration.

### Named Rules
**The Only-Overlays-Float Rule.** If it scrolls with the page, it has no shadow. Cards, plates, buttons and panels are flat at rest and on hover; hover is expressed by image scale, underline or colour, never by lift.

## Shapes

Corners are barely softened: 2px on almost everything (buttons, inputs, steppers, chips, image plates, sale tags, focus outlines). 4px appears on toasts and category boxes. Full rounding is reserved for the cart-count badge and the stock dot. Product imagery is cropped to 4:5 portrait plates; the hero is 4:3 on mobile, 16:9 at `sm` and a fixed 26–30rem band from `md`. Borders are always 1px. Lists are squared off: long-form lists use square bullets.

## Components

### Buttons
Squared, solid and quiet; they never shout louder than the headline.
- **Shape:** near-square corners (2px), medium-weight label at 14px, no uppercase.
- **Primary:** ink fill, paper text, 44px tall with 20px side padding; a 56px / 28px large size for Add to cart, Checkout and Place order.
- **Hover / Focus:** the fill eases to 85% ink over 200ms; a 1px press-down on active; the global 2px ink focus outline at 3px offset. Loading swaps the label for an inline spinner while keeping the width.
- **Ghost:** transparent with a strong-hairline border; on hover the border goes full ink over a 4% ink wash. Used for secondary routes out of empty states.
- **Accent:** chartreuse fill with accent-ink text and an 8%-darker hover. Defined in the button API but not used on any shipped surface.

### Chips (variation options)
- **Style:** 44px tall, 16px side padding, 2px corners, strong-hairline border, 14px label.
- **State:** selected options invert to ink fill and paper text; unavailable options are struck through at 60% opacity; keyboard focus draws the ink outline around the whole chip.

### Cards / Containers
- **Corner Style:** 2px.
- **Background:** product image plates sit on paper-2 so empty or loading images still read as a plate.
- **Shadow Strategy:** none (see Elevation).
- **Border:** none on product cards; category boxes have a 1px hairline that darkens to ink on hover.
- **Hover:** the image scales to 103.5% over 700ms expo-out and the name underlines.

### Inputs / Fields
- **Style:** 48px tall, paper fill, strong-hairline 1px border, 2px corners, 14px side padding, label above in 14px medium with an "Optional" note in ink-2.
- **Focus:** the border turns full ink; no glow.
- **Error:** border and message turn brick; the message carries an inline alert icon and is wired with `aria-describedby`.
- **Quantity stepper:** a bordered group of minus, tabular number and plus; 56px beside the large Add to cart button, 36px inside cart lines.

### Product Filters
A left sidebar on `/products` (14rem at `md`, 16rem at `lg`, sticky under the header): sections with 14px semibold labels for Category (checkboxes with ink accent and counts), Max price (a range slider with ink accent, from 0 to the most expensive product rounded up), Size and Colour (toggle chips; colour chips carry a small swatch), and a full-width ghost "Reset filters" button. Size and Colour only appear when products have them. Below `md` the sidebar folds behind a "Filters" button next to the sort select. Within a section any selected option matches; across sections all must match.

### Navigation
- **Header:** sticky bar (64px, 80px from `md`); the green two-peak brand mark (same shape as the favicon) beside the wordmark in Bricolage 800 at 18–20px on the left; on the right, the links Home / Products / Categories / Search in 15px medium ink-2 that turn ink on hover, with a 1px ink underline that grows from the left over 500ms on the expo-out curve on hover and keyboard focus, and stays drawn for the current page; then a "Cart" button with a cart icon and the count badge. Below `sm` the badge sits on the icon's corner.
- **Mobile:** links move into a left slide-over sheet listing destinations in title-size Bricolage; search becomes an icon.
- **Footer:** one hairline-topped row of 14px ink-2 small print: the copyright on the left, the demo-store note on the right (stacked and centred on mobile).

### Cart Drawer (signature)
A native `<dialog>` slide-over, 28rem wide, that enters from the right over the base duration on the expo-out curve, with the only lift shadow in page chrome. Adding a product opens it; the new line flashes chartreuse and fades back to paper over 1.6s, while the header count bumps to 130% scale. Escape, backdrop click and route changes close it.

### Home Hero
A row of photographs that scroll-snap horizontally (swipe, trackpad, or the square paper prev/next buttons at either edge), with a centred black caption bar (ink fill, paper text, title size) holding the page's h1 fixed on top. Short ink bars under the image show the current slide (ink for the current one, line-strong for the rest). No autoplay, no overlay gradients; under reduced motion slides jump instead of gliding.

## Do's and Don'ts

### Do:
- **Do** read every colour, face, size, radius and duration from the `@theme` tokens in `app/assets/css/main.css`; a re-skin should never require editing a component.
- **Do** set chartreuse as a solid field with accent-ink text, and keep it to the cart count, sale tag, just-added flash and success state.
- **Do** keep product cards plain: image plate, then the name and tabular price centred beneath it.
- **Do** keep page headings simple (no rule beneath, except on cart and checkout), and structure everything else with 12%-ink hairlines.
- **Do** use the 320ms expo-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`) for movement, and keep reduced-motion collapsing all animation to instant.
- **Do** design the 0-, 1- and many-product states in the same grid.

### Don't:
- **Don't** put a shadow on anything in page flow; the lift shadow belongs to overlays only.
- **Don't** use chartreuse for text, borders or tints on paper, and don't put small grey text on it.
- **Don't** round corners beyond 2px on controls and plates (4px is toasts only; full rounding is the count badge and status dot).
- **Don't** set labels in uppercase or with positive letter-spacing, and don't add small labels above headings.
- **Don't** autoplay the hero slider or add shadows to cards; keep the layouts plain.
- **Don't** set grid product names in the display face; they are Schibsted 16px semibold.
