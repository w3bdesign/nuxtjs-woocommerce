---
name: Nuxt WooCommerce
description: A headless WooCommerce storefront set like a printed lookbook index.
colors:
  paper: "oklch(0.975 0.004 250)"
  paper-2: "oklch(0.945 0.006 250)"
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
    fontSize: "clamp(2.75rem, 1.4rem + 5.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 88"
  headline:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.3rem + 2.8vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 88"
  title:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.15rem + 0.9vw, 1.875rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 88"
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
  featured-plate:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.xs}"
    padding: "16px"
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

**Creative North Star: "The Lookbook Index"**

The storefront is set like the index pages of a printed catalogue: very large, tightly tracked display type, generous image plates, and products laid out as entries with the name on the left, the price on the right and a hairline between them. Cool paper and near-black ink do almost all the work. One acid chartreuse is held back for the few places that should feel like a highlighter stroke: the featured plate, the cart count, the sale tag, the line just added to the cart, and the order-confirmed page.

Density is low and confident. Sections are separated by space and by a single ink rule under a heading, not by boxes. Depth is almost absent: surfaces are flat, corners are barely softened (2px), and the only lifted object is the slide-over cart drawer (and the toast that shares its layer). Motion is short and decisive: one expo-out curve, a 320ms base duration, a product image that morphs from grid plate to product page through View Transitions, and everything collapses to instant under reduced motion.

The brand layer is deliberately thin. Every colour, face, size and curve lives in one `@theme` block in `app/assets/css/main.css`, so a fork re-skins the store by editing tokens, not components.

**Key Characteristics:**
- Display type in Bricolage Grotesque at weight 800, tight negative tracking, narrowed width axis (`wdth` 88; 80 for the wordmark).
- Schibsted Grotesk for every interface and body string; tabular numerals on every price.
- Paper and ink at roughly 95% of every screen; chartreuse owns whole fields when it appears.
- 1px hairlines at ink-12% for structure; a full-ink rule under page and section headings.
- Flat by default; one shadow (`lift`), reserved for overlays.
- A 12-column shell with asymmetric (8/4, 7/5) splits rather than rows of equal cards.

## Colors

A near-monochrome cool paper-and-ink palette with a single acid chartreuse that appears as a solid field, never as a tint or a text colour on paper.

### Primary
- **Acid Chartreuse** (accent): The one committed accent. Fills the featured-product plate on the home page, the cart count when the cart has items, sale percentage tags, the flash on a newly added cart line, the order-success panel, and text selection. It is a background only.
- **Chartreuse Ink** (accent-ink): Deep olive text set on chartreuse. Every chartreuse field uses this for its text, never ink-2 or white.

### Neutral
- **Cool Paper** (paper): The page ground, the drawer surface, and the fill of inputs.
- **Paper Shade** (paper-2): Quiet secondary surface: empty image plates, the category panel on home, the empty cart count.
- **Index Ink** (ink): All primary text, primary buttons, selected option chips, the focus outline and the heading rules.
- **Pencil Grey** (ink-2): Secondary copy, nav links at rest, captions, breadcrumbs, counts and helper text.
- **Hairline** (line): 1px structural dividers: between catalogue entries, under the scrolled header, around the footer.
- **Strong Hairline** (line-strong): Control strokes: input and stepper borders, ghost buttons, unselected chips, the dashed empty-grid frame.

### Status
- **Brick** (danger): Field errors, the out-of-stock marker, error toasts, the checkout error notice.
- **Leaf** (success): The in-stock dot only.

In dark mode (`prefers-color-scheme: dark`) paper, ink, lines, status colours and the lift shadow are redefined to a deep ink ground with pale text; the chartreuse and its ink stay unchanged, because a solid chartreuse field reads on either ground.

### Named Rules
**The Highlighter Rule.** Chartreuse is a field, not a font colour. It fills a whole surface (plate, badge, tag, panel, selection) and its text is always accent-ink. It never sits under small grey text and never tints a border.

**The Five Fields Rule.** Chartreuse belongs to the featured plate, the cart count, the sale tag, the just-added flash and the success state. A new surface earns it only by being the single most important commercial moment on its screen.

## Typography

**Display Font:** Bricolage Grotesque (with ui-sans-serif, system-ui fallback), variable 400–800, loaded through @nuxt/fonts.
**Body Font:** Schibsted Grotesk (with ui-sans-serif, system-ui fallback), variable 400–700, stylistic set `ss01` on globally.

**Character:** A loud, slightly quirky grotesque, narrowed and packed tight, set against a sober newspaper sans. The display face does the selling; the body face does the operating.

### Hierarchy
- **Display** (800, fluid 44px to 96px, line-height 0.92, -0.04em): One per page: the home headline, the Shop / Cart / Checkout / Categories page titles, the success message. Kept to about 12ch on home.
- **Headline** (800, fluid 32px to 56px, line-height 1, -0.035em): Product names on the detail page and large catalogue entries, section heads ("More from the shop"), empty-state statements, category names, the footer wordmark, the search input.
- **Title** (700–800, fluid 22px to 30px, line-height 1.1, -0.02em): Card-level heads: the featured product name, checkout fieldset legends, the order summary head, large prices and the cart total.
- **Body** (400, 16px, line-height 1.5): Paragraph copy; long WooCommerce descriptions are capped at 65ch with line-height 1.65 in ink-2.
- **Label** (500, 14px): Buttons, nav links, form labels, grid product names and prices. No uppercase and no positive tracking anywhere in the system.
- **Small** (400–500, 12px): Captions, breadcrumbs, helper and error text, footer column labels, badge numerals.

Headings h1–h3 get `text-wrap: balance`; paragraphs get `text-wrap: pretty`. Every price and quantity carries tabular numerals (`.price`).

### Named Rules
**The Two Voices Rule.** Bricolage is for things you read from across the room (titles, names, statements); Schibsted is for everything you click, type or compare. Grid product names are Schibsted 14px medium, because in a dense grid they are data, not headlines.

**The Tabular Price Rule.** Any number a shopper compares (price, total, quantity, count) uses tabular figures so columns of prices align like a catalogue.

## Layout

One shared shell: centred, max 90rem, side gutters of 16px, 24px from `sm`, 40px from `lg`. Every section aligns to it. Inside, layout is a 12-column grid with deliberately unequal splits: the home hero is 7/5 at `md` and 8/4 at `lg` (headline beside the chartreuse plate); the bento row below is 8/4 (panorama beside the category index); large catalogue entries are image 5 / text 7 (4/8 at `lg`); the footer is 6/3/3.

Dense product grids are 2 columns on mobile, 3 at `md`, 4 at `xl`, with a 16px column gap and a 40px row gap so each entry breathes vertically. When the catalogue is small the grid gives way to the large `entry` layout so a single product never looks stranded.

Vertical rhythm is generous: 80px between major home sections (112px at `lg`), 128px before the footer. Section heads sit on a full-ink bottom rule with 16–20px below the text. The header is a 64px sticky bar that is transparent on paper at rest and gains a hairline and an 85% paper backdrop blur once the page scrolls.

Card internals are built with container queries: a grid entry stacks name over price below 16rem and sets them on one baseline, name left and price right, above it.

## Elevation & Depth

The system is flat. Hierarchy comes from scale, ink rules and the paper / paper-2 tonal step, not from shadows. Exactly one shadow token exists, and it marks things that float above the page in the top layer.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 24px 48px -12px oklch(0.19 0.02 265 / 0.22), 0 2px 6px oklch(0.19 0.02 265 / 0.08)`; dark: `0 24px 48px -12px oklch(0 0 0 / 0.6)`): The slide-over sheet (cart drawer and mobile menu) and toasts. Nothing in page flow.

The drawer's backdrop is ink at 35% opacity, fading over the base duration.

### Named Rules
**The Only-Overlays-Float Rule.** If it scrolls with the page, it has no shadow. Cards, plates, buttons and panels are flat at rest and on hover; hover is expressed by image scale, underline or colour, never by lift.

## Shapes

Corners are barely softened: 2px on almost everything (buttons, inputs, steppers, chips, image plates, the featured plate, the category panel, sale tags, focus outlines). 4px appears only on toasts. Full rounding is reserved for the cart-count badge and the stock dot. Product imagery is cropped to 4:5 portrait plates; the panorama is 16:9 on mobile and a fixed 26–30rem band on desktop. Borders are always 1px. Lists are squared off: long-form lists use square bullets.

## Components

### Buttons
Squared, solid and quiet; they never shout louder than the headline.
- **Shape:** near-square corners (2px), medium-weight label at 14px, no uppercase.
- **Primary:** ink fill, paper text, 44px tall with 20px side padding; a 56px / 28px large size for Add to cart, Checkout and Place order.
- **Hover / Focus:** the fill eases to 85% ink over 200ms; a 1px press-down on active; the global 2px ink focus outline at 3px offset. Loading swaps the label for an inline spinner while keeping the width.
- **Ghost:** transparent with a strong-hairline border; on hover the border goes full ink over a 4% ink wash. Used for secondary routes out of empty states.
- **Accent:** chartreuse fill with accent-ink text and an 8%-darker hover. Defined in the button API but not used on any shipped surface; the featured plate uses a primary button on chartreuse instead.

### Chips (variation options)
- **Style:** 44px tall, 16px side padding, 2px corners, strong-hairline border, 14px label.
- **State:** selected options invert to ink fill and paper text; unavailable options are struck through at 60% opacity; keyboard focus draws the ink outline around the whole chip.

### Cards / Containers
- **Corner Style:** 2px.
- **Background:** product image plates sit on paper-2 so empty or loading images still read as a plate; the home category index is a paper-2 panel with 24px padding.
- **Shadow Strategy:** none (see Elevation).
- **Border:** a hairline across the top of each catalogue entry's text block, separating plate from caption.
- **Hover:** the image scales to 103.5% over 700ms expo-out and the name underlines; arrows on "View product" style links nudge 4px right.

### Inputs / Fields
- **Style:** 48px tall, paper fill, strong-hairline 1px border, 2px corners, 14px side padding, label above in 14px medium with an "Optional" note in ink-2.
- **Focus:** the border turns full ink; no glow.
- **Error:** border and message turn brick; the message carries an inline alert icon and is wired with `aria-describedby`.
- **Quantity stepper:** a bordered group of minus, tabular number and plus; 56px beside the large Add to cart button, 36px inside cart lines.

### Navigation
- **Header:** 64px sticky bar; the green two-peak brand mark (same shape as the favicon) beside the wordmark in Bricolage 800 at 18px with `wdth` 80; primary links in 14px ink-2 that turn ink on hover, with a 1px ink underline that grows from the left for the current page; a "Cart" button with a cart icon and the count badge on the right.
- **Mobile:** links move into a left slide-over sheet listing destinations in title-size Bricolage; search becomes an icon.
- **Footer:** hairline-topped, a headline-size wordmark, two short link columns with 12px ink-2 labels, and a hairline-separated small print row.

### Cart Drawer (signature)
A native `<dialog>` slide-over, 28rem wide, that enters from the right over the base duration on the expo-out curve, with the only lift shadow in page chrome. Adding a product opens it; the new line flashes chartreuse and fades back to paper over 1.6s, while the header count bumps to 130% scale. Escape, backdrop click and route changes close it.

### Featured Plate (signature)
A chartreuse field holding a 4:5 product image on paper, the product name in title size, the price and a full-width primary button, so the first viewport can add to cart directly. Its sale tag inverts to ink with chartreuse numerals.

## Do's and Don'ts

### Do:
- **Do** read every colour, face, size, radius and duration from the `@theme` tokens in `app/assets/css/main.css`; a re-skin should never require editing a component.
- **Do** set chartreuse as a solid field with accent-ink text, and keep it to the featured plate, cart count, sale tag, just-added flash and success state.
- **Do** lay product information out as a catalogue entry: name left, tabular price right, a 1px hairline between plate and caption.
- **Do** mark page and section headings with a full-ink rule beneath them, and structure everything else with 12%-ink hairlines.
- **Do** use the 320ms expo-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`) for movement, and keep reduced-motion collapsing all animation to instant.
- **Do** design the 0-, 1- and many-product states; switch to the large entry layout when the catalogue is thin.

### Don't:
- **Don't** put a shadow on anything in page flow; the lift shadow belongs to overlays only.
- **Don't** use chartreuse for text, borders or tints on paper, and don't put small grey text on it.
- **Don't** round corners beyond 2px on controls and plates (4px is toasts only; full rounding is the count badge and status dot).
- **Don't** set labels in uppercase or with positive letter-spacing, and don't add small labels above headings.
- **Don't** build a carousel hero or a row of equal shadowed cards; use the asymmetric 12-column splits.
- **Don't** set grid product names in the display face; in dense grids they are Schibsted 14px medium.
