import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getStartingPackagePrice } from "../src/modules/catalog/pricing-helper";

describe("Single-Source Package Pricing Helper", () => {
  it("returns the lowest active package price", () => {
    assert.equal(
      getStartingPackagePrice([
        { price: 149000 },
        { price: 49000 },
        { price: 99000 },
      ]),
      49000
    );
  });

  it("returns 0 when package list is empty or invalid", () => {
    assert.equal(getStartingPackagePrice([]), 0);
    assert.equal(getStartingPackagePrice([{ price: -10 }]), 0);
  });
});
