export interface NavLink {
  to: string;
  label: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/categories", label: "Categories" },
  { to: "/search", label: "Search" },
] as const;
