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
