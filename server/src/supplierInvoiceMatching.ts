export type InvoiceMatchLine = { itemId: string; quantity: number; unitCostMinor: number };
export type OrderMatchLine = { itemId: string; quantity: number; unitCostMinor: number; receivedQuantity: number };
export type MatchingTolerance = { amountToleranceMinor: number; quantityTolerance: number };
export function calculateInvoiceMatch(invoice: InvoiceMatchLine[], order: OrderMatchLine[], received: Map<string, number>, tolerance: MatchingTolerance) {
  const orderByItem = new Map(order.map((line) => [line.itemId, line]));
  const explanations = invoice.map((line) => {
    const source = orderByItem.get(line.itemId), receivedQuantity = received.get(line.itemId) ?? 0;
    if (!source) return { itemId: line.itemId, outcome: "blocked" as const, reason: "Item is not present on the purchase order", quantityVariance: line.quantity, unitPriceVarianceMinor: 0, subtotalVarianceMinor: 0 };
    const quantityVariance = line.quantity - receivedQuantity;
    const unitPriceVarianceMinor = line.unitCostMinor - source.unitCostMinor;
    const subtotalVarianceMinor = line.quantity * line.unitCostMinor - line.quantity * source.unitCostMinor;
    const unreceived = line.quantity - receivedQuantity;
    const blocked = line.quantity > receivedQuantity || line.quantity > source.quantity || line.quantity < 1;
    const variance = Math.abs(unitPriceVarianceMinor) > tolerance.amountToleranceMinor || Math.abs(quantityVariance) > tolerance.quantityTolerance;
    return { itemId: line.itemId, outcome: blocked ? "blocked" as const : variance ? "variance_review" as const : "matched" as const, reason: blocked ? `Invoice quantity exceeds recorded receipts or ordered quantity (received ${receivedQuantity})` : variance ? "Quantity or unit-price variance exceeds the active tolerance" : "Quantity and unit price are within the active tolerance", quantityVariance, unitPriceVarianceMinor, subtotalVarianceMinor };
  });
  const status = explanations.some((line) => line.outcome === "blocked") ? "blocked" : explanations.some((line) => line.outcome === "variance_review") ? "variance_review" : "matched";
  return { status, explanations, invoiceSubtotalMinor: invoice.reduce((sum, line) => sum + line.quantity * line.unitCostMinor, 0), orderSubtotalForInvoicedQuantitiesMinor: invoice.reduce((sum, line) => { const source = orderByItem.get(line.itemId); return sum + (source ? line.quantity * source.unitCostMinor : 0); }, 0) };
}
export function validTolerance(amountToleranceMinor: number, quantityTolerance: number) {
  return Number.isSafeInteger(amountToleranceMinor) && amountToleranceMinor >= 0 && amountToleranceMinor <= 10000000 && Number.isSafeInteger(quantityTolerance) && quantityTolerance >= 0 && quantityTolerance <= 1000;
}
