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
  return (html ?? "").replace(/<\/?[^>]+(>|$)/g, "").replace(/\s+/g, " ").trim();
}
