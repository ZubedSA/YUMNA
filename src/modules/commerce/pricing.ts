import type { DiscountType } from "@prisma/client";

export interface CouponCalculationInput {
  discountType: DiscountType;
  discountValue: number;
  maxDiscount?: number | null;
}

export function calculateOrderTotals(
  subtotalAmount: number,
  coupon?: CouponCalculationInput | null
): {
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
} {
  const safeSubtotal = Math.max(0, Math.floor(subtotalAmount));
  if (!coupon) {
    return {
      subtotalAmount: safeSubtotal,
      discountAmount: 0,
      totalAmount: safeSubtotal,
    };
  }

  let discountAmount =
    coupon.discountType === "PERCENTAGE"
      ? Math.floor((safeSubtotal * coupon.discountValue) / 100)
      : Math.floor(coupon.discountValue);

  if (coupon.maxDiscount !== undefined && coupon.maxDiscount !== null) {
    discountAmount = Math.min(discountAmount, Math.max(0, coupon.maxDiscount));
  }

  discountAmount = Math.max(0, Math.min(discountAmount, safeSubtotal));
  const totalAmount = Math.max(0, safeSubtotal - discountAmount);

  return {
    subtotalAmount: safeSubtotal,
    discountAmount,
    totalAmount,
  };
}
