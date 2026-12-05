export interface WooImage {
  sourceUrl: string | null;
  altText?: string | null;
}

export type StockStatus = "IN_STOCK" | "OUT_OF_STOCK" | "ON_BACKORDER";

export interface ProductVariation {
  databaseId: number;
  name: string;
  stockStatus?: StockStatus | null;
  stockQuantity?: number | null;
  purchasable?: boolean | null;
  onSale?: boolean | null;
  price?: string | null;
  salePrice?: string | null;
  regularPrice?: string | null;
}

/** Shape shared by list queries (grid cards). */
export interface ProductSummary {
  databaseId: number;
  name: string;
  slug: string;
  onSale?: boolean | null;
  type?: string | null;
  image?: WooImage | null;
  price?: string | null;
  regularPrice?: string | null;
  salePrice?: string | null;
}

/** A taxonomy term (category, colour or size) as returned by WPGraphQL. */
export interface Term {
  name: string;
  slug: string;
}

/** A list product with the fields the /products filters use. */
export interface FilterableProduct extends ProductSummary {
  productCategories?: { nodes: Term[] } | null;
  allPaColors?: { nodes: Term[] } | null;
  allPaSizes?: { nodes: Term[] } | null;
}

export interface Product extends ProductSummary {
  description?: string | null;
  shortDescription?: string | null;
  stockStatus?: StockStatus | null;
  stockQuantity?: number | null;
  galleryImages?: { nodes: WooImage[] } | null;
  productCategories?: { nodes: Category[] } | null;
  variations?: { nodes: ProductVariation[] } | null;
}

export interface Category {
  databaseId?: number;
  name: string;
  slug: string;
  count?: number | null;
}

export interface CartItem {
  key: string;
  quantity: number;
  total: string | null;
  subtotal: string | null;
  product: ProductSummary;
  variation: (ProductVariation & { image?: WooImage | null }) | null;
}

export interface CartTotals {
  subtotal: string | null;
  total: string | null;
  totalTax: string | null;
  shippingTotal: string | null;
  discountTotal: string | null;
}

export interface WooCart extends CartTotals {
  contents: {
    itemCount: number;
    nodes: Array<{
      key: string;
      quantity: number;
      total: string | null;
      subtotal: string | null;
      product: { node: ProductSummary };
      variation: { node: CartItem["variation"] } | null;
    }>;
  };
}
