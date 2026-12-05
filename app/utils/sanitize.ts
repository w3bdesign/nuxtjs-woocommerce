import DOMPurify from "isomorphic-dompurify";

// Links that open a new tab must not get a handle on this window (reverse tabnabbing).
// Registered once per module instance; the check makes it idempotent under HMR.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.getAttribute("target") === "_blank") {
    node.setAttribute("rel", "noopener noreferrer");
  }
});

/**
 * Sanitize WooCommerce HTML for rendering with `v-html`. DOMPurify runs in the browser and, via jsdom,
 * during SSR. Call it where the data is fetched, not in templates, so the server-sanitized string is
 * what hydrates and the two DOM implementations never have to agree byte-for-byte.
 *
 * Allows ordinary rich text (headings, lists, links, images, tables). Drops scripts, event handlers,
 * `javascript:` URLs, SVG/MathML, iframes, forms, and inline styles that could restyle the page.
 */
export function sanitizeHtml(html?: string | null): string {
  if (!html) return "";
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "select", "textarea"],
    // Keep authored "open in new tab" links; the hook above adds rel="noopener noreferrer" to them.
    ADD_ATTR: ["target"],
    FORBID_ATTR: ["style"],
  });
}
