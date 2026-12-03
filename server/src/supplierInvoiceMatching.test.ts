import { describe, expect, it } from "vitest";
import { calculateInvoiceMatch, validTolerance } from "./supplierInvoiceMatching.js";
const order = [{ itemId: "item-a", quantity: 10, unitCostMinor: 100, receivedQuantity: 8 }];
describe("supplier invoice matching", () => {
  it("matches quantities and prices within configured tolerances", () => {
    const result = calculateInvoiceMatch([{ itemId: "item-a", quantity: 8, unitCostMinor: 100 }], order, new Map([["item-a", 8]]), { amountToleranceMinor: 0, quantityTolerance: 0 });
    expect(result.status).toBe("matched"); expect(result.invoiceSubtotalMinor).toBe(800);
  });
  it("blocks over-receipt and items not on the purchase order", () => {
    expect(calculateInvoiceMatch([{ itemId: "item-a", quantity: 9, unitCostMinor: 100 }], order, new Map([["item-a", 8]]), { amountToleranceMinor: 0, quantityTolerance: 0 }).status).toBe("blocked");
    expect(calculateInvoiceMatch([{ itemId: "other", quantity: 1, unitCostMinor: 100 }], order, new Map(), { amountToleranceMinor: 0, quantityTolerance: 0 }).status).toBe("blocked");
  });
  it("routes material price variance for finance review", () => {
    const result = calculateInvoiceMatch([{ itemId: "item-a", quantity: 8, unitCostMinor: 125 }], order, new Map([["item-a", 8]]), { amountToleranceMinor: 5, quantityTolerance: 0 });
    expect(result.status).toBe("variance_review"); expect(result.explanations[0]?.unitPriceVarianceMinor).toBe(25);
  });
  it("validates tolerance bounds", () => { expect(validTolerance(0, 0)).toBe(true); expect(validTolerance(-1, 0)).toBe(false); expect(validTolerance(1.2, 0)).toBe(false); });
});
