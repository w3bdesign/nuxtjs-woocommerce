export interface NavLink {
  to: string;
  label: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { to: "/products", label: "Shop" },
  { to: "/categories", label: "Categories" },
  { to: "/search", label: "Search" },
] as const;

export const SOURCE_URL = "https://github.com/w3bdesign/nuxtjs-woocommerce";

/** Strip tags from WooCommerce HTML for plain-text contexts (meta descriptions, alt text). */
export function stripHtml(html: string | null | undefined): string {
  let sanitized = html ?? "";
  let previous: string;

  do {
    previous = sanitized;
    sanitized = sanitized.replace(/<[^>]*>/g, "");
  } while (sanitized !== previous);

  return sanitized.replace(/\s+/g, " ").trim();
}
