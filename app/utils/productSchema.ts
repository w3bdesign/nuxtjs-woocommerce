import type { Product } from "~/types/woo";
import { stripHtml } from "./html";
import { parsePrice, priceBounds } from "./price";

const availability = {
  IN_STOCK: "https://schema.org/InStock",
  OUT_OF_STOCK: "https://schema.org/OutOfStock",
  ON_BACKORDER: "https://schema.org/BackOrder",
};

function productOffer(product: Product, priceCurrency: string, url: string) {
  const common = {
    url,
    priceCurrency,
    availability: product.stockStatus ? availability[product.stockStatus] : undefined,
  };

  // The parent price covers the whole catalog of variations, even when the detail query is capped.
  if (product.type === "VARIABLE") {
    const [lowPrice, highPrice = lowPrice] = priceBounds(product.price);
    if (lowPrice == null || highPrice == null || lowPrice < 0 || highPrice < lowPrice) return;
    return { "@type": "AggregateOffer", ...common, lowPrice, highPrice };
  }

  const price = parsePrice(product.onSale && product.salePrice ? product.salePrice : product.price);
  if (product.type !== "SIMPLE" || price == null || price < 0) return;
  return { "@type": "Offer", ...common, price };
}

export function productSchema(product: Product, currency: string, url: string) {
  return {
    "@type": "Product",
    name: product.name,
    url,
    description: stripHtml(product.shortDescription || product.description) || undefined,
    image: product.image?.sourceUrl || undefined,
    offers: productOffer(product, currency, url),
  };
}
