import { Parser } from "htmlparser2";

/** Elements whose content is never visible text. */
const HIDDEN_ELEMENTS = new Set(["noscript", "script", "style", "template"]);

/** Elements that visually break text, so "<p>a</p><p>b</p>" reads "a b" rather than "ab". */
const BLOCK_ELEMENTS = new Set([
  "address", "article", "aside", "blockquote", "br", "dd", "div", "dl", "dt", "figcaption", "figure", "footer",
  "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "nav", "ol", "p", "pre", "section", "table",
  "td", "th", "tr", "ul",
]);

/**
 * Extract the visible text from WooCommerce HTML for plain-text contexts (meta descriptions, alt text,
 * comparisons). Streams the HTML through htmlparser2 (no DOM, so it works the same in SSR and the browser),
 * skipping `<script>`, `<style>` and friends; entities like `&#8217;` come out decoded.
 *
 * The result is plain text, not safe HTML: render it with text interpolation; use `sanitizeHtml` for `v-html`.
 */
export function stripHtml(html?: string | null): string {
  if (!html) return "";
  const out: string[] = [];
  let hiddenDepth = 0;
  const parser = new Parser(
    {
      onopentagname(name) {
        if (HIDDEN_ELEMENTS.has(name)) hiddenDepth++;
        else if (BLOCK_ELEMENTS.has(name)) out.push(" ");
      },
      onclosetag(name) {
        if (HIDDEN_ELEMENTS.has(name)) hiddenDepth = Math.max(0, hiddenDepth - 1);
        else if (BLOCK_ELEMENTS.has(name)) out.push(" ");
      },
      ontext(text) {
        if (hiddenDepth === 0) out.push(text);
      },
    },
    { decodeEntities: true, lowerCaseTags: true },
  );
  parser.write(html);
  parser.end();
  return out.join("").replace(/\s+/g, " ").trim();
}
