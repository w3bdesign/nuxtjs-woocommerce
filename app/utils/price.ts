const ENTITY = /&(nbsp|#160|#8239);/g;

/**
 * Parse a WooCommerce price string such as "kr&nbsp;1 398,00", "$1,398.00"
 * or "kr 198,00 - kr 299,00" into a number. A range returns its lower bound.
 * Returns null when nothing numeric is present.
 */
type Separator = "," | ".";

/**
 * Work out which character is the decimal separator in a digits-and-separators
 * string. When both appear, the last one wins ("1.398,00" / "1,398.00"). When
 * only one appears, it counts as decimal only if it occurs once and is followed
 * by one or two digits ("699,00"), otherwise it groups thousands ("1,398").
 */
function decimalSeparator(cleaned: string): Separator | null {
  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) return lastComma > lastDot ? "," : ".";
  if (lastComma === -1 && lastDot === -1) return null;

  const sep: Separator = lastComma > -1 ? "," : ".";
  const decimals = cleaned.length - cleaned.lastIndexOf(sep) - 1;
  const occurrences = cleaned.split(sep).length - 1;
  return occurrences === 1 && decimals > 0 && decimals <= 2 ? sep : null;
}

export function parsePrice(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const first = raw.replace(ENTITY, " ").split(/\s[-–]\s/)[0] ?? "";
  // Strip the period in "kr." before removing letters so it cannot become a decimal separator.
  const cleaned = first.replace(/(?<=\p{L})\./gu, "").replace(/[^\d.,-]/g, "");
  if (!/\d/.test(cleaned)) return null;

  const decimalSep = decimalSeparator(cleaned);
  let normalised = cleaned.replace(/[.,]/g, "");
  if (decimalSep) {
    const groupSep = decimalSep === "," ? "." : ",";
    normalised = cleaned.replaceAll(groupSep, "").replace(decimalSep, ".");
  }

  const value = Number.parseFloat(normalised);
  return Number.isFinite(value) ? value : null;
}

export function priceBounds(raw: string | null | undefined) {
  return raw ? raw.replace(ENTITY, " ").split(/\s[-–]\s/).map(parsePrice) : [];
}

/** True when the raw price string describes a range ("kr 198 - kr 299"). */
export function isPriceRange(raw: string | null | undefined): boolean {
  return !!raw && /\s[-–]\s/.test(raw.replace(ENTITY, " "));
}

export function formatMoney(value: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    // Whole amounts drop the decimals ("699 kr"); anything else shows two ("699,50 kr", not "699,5 kr").
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}
