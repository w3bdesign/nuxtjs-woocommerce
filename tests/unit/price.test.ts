import { describe, expect, it } from "vitest";
import { formatMoney, isPriceRange, parsePrice } from "~/utils/price";

describe("parsePrice", () => {
  it.each([
    ["kr&nbsp;699,00", 699],
    ["kr&nbsp;1&nbsp;398,00", 1398],
    ["kr 1 398,00", 1398],
    ["kr\u00a01\u202f398,50", 1398.5],
    ["1.398,00", 1398],
    ["$1,398.00", 1398],
    ["$19.99", 19.99],
    ["19,99&nbsp;kr.", 19.99],
    ["1.398,50 kr.", 1398.5],
    ["-19,99kr.", -19.99],
    ["kr.&nbsp;19.99", 19.99],
    ["19,99 kr. - 29,99 kr.", 19.99],
    ["1,398", 1398],
    ["1.398", 1398],
    ["699,5", 699.5],
    ["kr&nbsp;198,00 - kr&nbsp;299,00", 198],
    ["kr 198,00 – kr 299,00", 198],
  ])("parses %j as %d", (raw, expected) => {
    expect(parsePrice(raw)).toBe(expected);
  });

  it.each([null, undefined, "", "Free", "kr"])("returns null for %j", (raw) => {
    expect(parsePrice(raw)).toBeNull();
  });
});

describe("isPriceRange", () => {
  it("detects ranges written with a hyphen or an en dash", () => {
    expect(isPriceRange("kr&nbsp;198,00 - kr&nbsp;299,00")).toBe(true);
    expect(isPriceRange("kr 198,00 – kr 299,00")).toBe(true);
  });

  it("does not treat a single or missing price as a range", () => {
    expect(isPriceRange("kr&nbsp;699,00")).toBe(false);
    expect(isPriceRange(null)).toBe(false);
  });
});

describe("formatMoney", () => {
  // Intl puts no-break spaces in Norwegian output; compare with plain spaces.
  const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

  it("drops the decimals for whole amounts", () => {
    expect(plain(formatMoney(699, "NOK", "nb-NO"))).toBe("699 kr");
    expect(plain(formatMoney(1398, "NOK", "nb-NO"))).toBe("1 398 kr");
  });

  it("shows two decimals when there are øre", () => {
    expect(plain(formatMoney(699.5, "NOK", "nb-NO"))).toBe("699,50 kr");
  });

  it("follows the given locale and currency", () => {
    expect(formatMoney(19.99, "USD", "en-US")).toBe("$19.99");
  });
});
