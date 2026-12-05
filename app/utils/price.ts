const ENTITY = /&(nbsp|#160|#8239);/g;

/**
 * Parse a WooCommerce price string such as "kr&nbsp;1 398,00", "$1,398.00"
 * or "kr 198,00 - kr 299,00" into a number. A range returns its lower bound.
 * Returns null when nothing numeric is present.
 */
export function parsePrice(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const first = raw.replace(ENTITY, " ").split(/\s[-–]\s/)[0] ?? "";
  const cleaned = first.replace(/[^\d.,-]/g, "");
  if (!/\d/.test(cleaned)) return null;

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  let decimalSep: "," | "." | null = null;

  if (lastComma > -1 && lastDot > -1) {
    decimalSep = lastComma > lastDot ? "," : ".";
  } else if (lastComma > -1 || lastDot > -1) {
    const sep = lastComma > -1 ? "," : ".";
    const decimals = cleaned.length - cleaned.lastIndexOf(sep) - 1;
    const occurrences = cleaned.split(sep).length - 1;
    if (occurrences === 1 && decimals > 0 && decimals <= 2) decimalSep = sep;
  }

  const normalised = decimalSep
    ? cleaned.replaceAll(decimalSep === "," ? "." : ",", "").replace(decimalSep, ".")
    : cleaned.replace(/[.,]/g, "");

  const value = Number.parseFloat(normalised);
  return Number.isFinite(value) ? value : null;
}

/** True when the raw price string describes a range ("kr 198 - kr 299"). */
export function isPriceRange(raw: string | null | undefined): boolean {
  return !!raw && /\s[-–]\s/.test(raw.replace(ENTITY, " "));
}

export function formatMoney(value: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}
