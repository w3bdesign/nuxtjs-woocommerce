import { describe, expect, it } from "vitest";
import { productSchema } from "~/utils/productSchema";

const product = { databaseId: 1, name: "Chair", slug: "chair", type: "SIMPLE", price: "kr 1 200,00" };
const url = "https://shop.example.com/product/chair";

describe("product schema", () => {
  it("keeps the decimal amount when a currency suffix ends in a period", () => {
    const schema = productSchema({ ...product, price: "19,99&nbsp;kr." }, "DKK", url);
    expect(schema.offers).toMatchObject({ price: 19.99, priceCurrency: "DKK" });
  });

  it("uses the current sale price and strips description markup", () => {
    const schema = productSchema({
      ...product,
      description: "<p>Oak &amp; ash</p>",
      stockStatus: "ON_BACKORDER",
      onSale: true,
      salePrice: "kr&nbsp;899,50",
    }, "NOK", url);
    expect(schema).toMatchObject({
      description: "Oak & ash",
      url,
      offers: { "@type": "Offer", price: 899.5, priceCurrency: "NOK", availability: "https://schema.org/BackOrder" },
    });
  });

  it("uses the full range of variable products", () => {
    const variable = { ...product, type: "VARIABLE", price: "$1,100.50 – $2,000.00" };
    expect(productSchema(variable, "USD", url).offers).toMatchObject({
      "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: 1100.5, highPrice: 2000,
    });
  });

  it("omits unknown information and preserves zero prices", () => {
    expect(productSchema({ ...product, price: null }, "NOK", url).offers).toBeUndefined();
    expect(productSchema({ ...product, type: "VARIABLE", price: "200 - unknown" }, "NOK", url).offers).toBeUndefined();
    const schema = productSchema({ ...product, price: "0" }, "NOK", url);
    expect(schema.offers).toMatchObject({ price: 0, availability: undefined });
    expect(schema.image).toBeUndefined();
  });
});
