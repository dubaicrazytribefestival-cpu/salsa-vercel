// Single source of truth for what each course/tier costs.
// Amounts are in AED. The client only ever sends a courseLevel + pricingTier
// key — never a raw amount — so nobody can tamper with the price client-side.

export type CourseLevel = "level1" | "level2";
export type PricingTier = "regular" | "early_bird" | "bachata_member";

export const PRICING: Record<CourseLevel, Partial<Record<PricingTier, number>>> = {
  level1: { regular: 300, early_bird: 250, bachata_member: 235 },
  level2: { regular: 450, bachata_member: 400 },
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
