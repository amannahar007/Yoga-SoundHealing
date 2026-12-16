import { describe, expect, it } from "vitest";
import { calculateSavingsInr, formatInr } from "../src/lib/format";

describe("INR formatting and reference price savings calculation", () => {
  it("formats Indian rupee amounts with Intl en-IN commas", () => {
    expect(formatInr(24000)).toBe("₹24,000");
    expect(formatInr(35000)).toBe("₹35,000");
    expect(formatInr(16000)).toBe("₹16,000");
    expect(formatInr(125000)).toBe("₹1,25,000");
  });

  it("derives arithmetic savings only when compareAtInr exceeds priceInr", () => {
    expect(calculateSavingsInr(24000, 35000)).toBe(11000);
    expect(calculateSavingsInr(16000, 24000)).toBe(8000);
    expect(calculateSavingsInr(24000, 24000)).toBeNull();
    expect(calculateSavingsInr(24000, 18000)).toBeNull();
    expect(calculateSavingsInr(24000, undefined)).toBeNull();
  });
});
