/**
 * Price formatting bound to the store's runtime-configured currency and locale.
 */
export function usePrice() {
  const { currency, currencyLocale } = useRuntimeConfig().public;

  const format = (raw: string | number | null | undefined): string => {
    const value = typeof raw === "number" ? raw : parsePrice(raw);
    return value === null ? "" : formatMoney(value, currency, currencyLocale);
  };

  /** Whole-percent discount when a sale price undercuts the regular price, else null. */
  const discount = (regular: string | null | undefined, sale: string | null | undefined): number | null => {
    const was = parsePrice(regular);
    const now = parsePrice(sale);
    return was && now && was > now ? Math.round(((was - now) / was) * 100) : null;
  };

  return { format, parse: parsePrice, isRange: isPriceRange, discount };
}
