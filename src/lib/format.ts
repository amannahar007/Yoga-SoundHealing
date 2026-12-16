const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatInr(amountInr: number): string {
  if (!Number.isFinite(amountInr) || amountInr < 0) {
    return "";
  }
  return inrFormatter.format(Math.round(amountInr));
}

export function calculateSavingsInr(
  priceInr: number | undefined,
  compareAtInr: number | undefined
): number | null {
  if (
    typeof priceInr !== "number" ||
    typeof compareAtInr !== "number" ||
    !Number.isFinite(priceInr) ||
    !Number.isFinite(compareAtInr) ||
    compareAtInr <= priceInr
  ) {
    return null;
  }
  return Math.round(compareAtInr - priceInr);
}
