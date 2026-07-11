// Single source of truth for what each course/tier costs.
// Amounts are in AED. The client only ever sends a courseLevel + pricingTier
// key — never a raw amount — so nobody can tamper with the price client-side.

export type CourseLevel = "level1" | "level2";
export type PricingTier = "regular" | "early_bird" | "single_class";

// early_bird is intentionally absent: the offer has closed and
// create-payment rejects that tier before ever looking up a price.
// single_class is a drop-in day price: one 2-hour class, either level.
export const PRICING: Record<CourseLevel, Partial<Record<PricingTier, number>>> = {
  level1: { regular: 300, single_class: 165 },
  level2: { regular: 450, single_class: 165 },
};

export const COURSE_LABELS: Record<CourseLevel, string> = {
  level1: "Salsa On1 - Level 1 (Beginners)",
  level2: "Salsa On1 - Level 2 (Improvers)",
};

// Payment processing fee passed through to the buyer, applied after any
// coupon discount: final = (base - discount) * (1 + CHECKOUT_FEE_RATE)
export const CHECKOUT_FEE_RATE = 0.025;

export function getPriceAED(courseLevel: string, pricingTier: string): number | null {
  const level = PRICING[courseLevel as CourseLevel];
  if (!level) return null;
  const price = level[pricingTier as PricingTier];
  return typeof price === "number" ? price : null;
}
