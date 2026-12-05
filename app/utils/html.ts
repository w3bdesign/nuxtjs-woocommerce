import DOMPurify from "isomorphic-dompurify";

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;

/** Elements whose content is never visible text (DOMPurify keeps `<style>` by default). */
const HIDDEN_ELEMENTS = new Set(["noscript", "script", "style", "template"]);

/** Elements that visually break text, so "<p>a</p><p>b</p>" reads "a b" rather than "ab". */
const BLOCK_ELEMENTS = new Set([
  "address", "article", "aside", "blockquote", "br", "dd", "div", "dl", "dt", "figcaption", "figure", "footer",
  "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "nav", "ol", "p", "pre", "section", "table",
  "td", "th", "tr", "ul",
]);

function collectText(parent: Node, out: string[]): void {
  for (const node of parent.childNodes) {
    if (node.nodeType === TEXT_NODE) {
      out.push(node.nodeValue ?? "");
    } else if (node.nodeType === ELEMENT_NODE) {
      const name = node.nodeName.toLowerCase();
      if (HIDDEN_ELEMENTS.has(name)) continue;
      const block = BLOCK_ELEMENTS.has(name);
      if (block) out.push(" ");
      collectText(node, out);
      if (block) out.push(" ");
    }
  }
}

/**
 * Extract the visible text from WooCommerce HTML for plain-text contexts (meta descriptions, alt text,
 * comparisons). Parses with a real DOM (the browser's, or jsdom during SSR) via DOMPurify, then reads the
 * text nodes, skipping `<script>`, `<style>` and friends, so entities like `&#8217;` come out decoded.
 *
 * The result is plain text, not safe HTML: render it with text interpolation; use `sanitizeHtml` for `v-html`.
 */
export function stripHtml(html?: string | null): string {
  if (!html) return "";
  // Typed nullable: DOMPurify returns null when it has no usable DOM.
  const fragment = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true });
  if (!fragment) return "";
  const out: string[] = [];
  collectText(fragment, out);
  return out.join("").replace(/\s+/g, " ").trim();
}
