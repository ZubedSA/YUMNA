import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateOrderTotals } from "../src/modules/commerce/pricing";

describe("Commerce Pricing & Coupon Calculation", () => {
  it("returns subtotal when no coupon is provided", () => {
    const res = calculateOrderTotals(69000, null);
    assert.deepEqual(res, {
      subtotalAmount: 69000,
      discountAmount: 0,
      totalAmount: 69000,
    });
  });

  it("calculates percentage discount with maxDiscount cap", () => {
    const res = calculateOrderTotals(99000, {
      discountType: "PERCENTAGE",
      discountValue: 50,
      maxDiscount: 25000,
    });
    assert.deepEqual(res, {
      subtotalAmount: 99000,
      discountAmount: 25000,
      totalAmount: 74000,
    });
  });

  it("clamps fixed discount so totalAmount never becomes negative", () => {
    const res = calculateOrderTotals(39000, {
      discountType: "FIXED",
      discountValue: 100000,
    });
    assert.deepEqual(res, {
      subtotalAmount: 39000,
      discountAmount: 39000,
      totalAmount: 0,
    });
  });
});
