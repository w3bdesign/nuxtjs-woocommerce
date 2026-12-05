import sanitize from "sanitize-html";

/**
 * Sanitize WooCommerce HTML for rendering with `v-html`. Uses sanitize-html (an htmlparser2-based allowlist,
 * no DOM needed), so it runs the same way during SSR and in the browser. Call it where the data is fetched,
 * not in templates, so the server-sanitized string is what hydrates.
 *
 * Do not swap this for DOMPurify/jsdom: jsdom's dependency chain does `require()` of an ES module, which
 * crashes every SSR page on Vercel (ERR_REQUIRE_ESM).
 *
 * Allows ordinary rich text (headings, lists, links, images, tables). Drops scripts, event handlers,
 * `javascript:` URLs, SVG/MathML, iframes, forms, and inline styles that could restyle the page.
 */
export function sanitizeHtml(html?: string | null): string {
  if (!html) return "";
  return sanitize(html, {
    allowedTags: [...sanitize.defaults.allowedTags, "img", "h1", "h2"],
    allowedAttributes: {
      a: ["href", "name", "target", "rel", "title"],
      img: ["src", "srcset", "sizes", "alt", "title", "width", "height", "loading"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      "*": ["id", "class", "lang", "dir"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href", "src", "cite"],
    allowProtocolRelative: false,
    transformTags: {
      // Links that open a new tab must not get a handle on this window (reverse tabnabbing).
      a: (tagName, attribs) =>
        attribs.target === "_blank"
          ? { tagName, attribs: { ...attribs, rel: "noopener noreferrer" } }
          : { tagName, attribs },
    },
  });
}
