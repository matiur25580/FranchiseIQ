export type RoyaltyBasis = "gross_sales" | "net_sales" | "flat_per_location";
export type RoyaltySchedule = { basis: RoyaltyBasis; rateBps?: number; flatAmountMinor?: number; minimumMinor?: number; maximumMinor?: number };
export function calculateRoyalty(input: { grossSalesMinor: number; netSalesMinor: number; locationCount: number; schedule: RoyaltySchedule }) {
  const { grossSalesMinor, netSalesMinor, locationCount, schedule } = input;
  for (const value of [grossSalesMinor, netSalesMinor, locationCount]) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error("Royalty inputs must be non-negative safe integers");
  }
  if (netSalesMinor > grossSalesMinor) throw new Error("Net sales cannot exceed gross sales");
  let amountMinor: number;
  if (schedule.basis === "flat_per_location") {
    if (!Number.isSafeInteger(schedule.flatAmountMinor) || (schedule.flatAmountMinor ?? -1) < 0) throw new Error("A valid flat amount is required");
    amountMinor = (schedule.flatAmountMinor ?? 0) * locationCount;
  } else {
    const base = schedule.basis === "gross_sales" ? grossSalesMinor : netSalesMinor;
    if (!Number.isSafeInteger(schedule.rateBps) || (schedule.rateBps ?? -1) < 0 || (schedule.rateBps ?? 0) > 10000) throw new Error("Royalty rate must be between 0 and 10000 basis points");
    amountMinor = Number((BigInt(base) * BigInt(schedule.rateBps ?? 0) + 5000n) / 10000n);
  }
  if (!Number.isSafeInteger(amountMinor)) throw new Error("Calculated royalty exceeds the supported amount range");
  if (schedule.minimumMinor !== undefined && (!Number.isSafeInteger(schedule.minimumMinor) || schedule.minimumMinor < 0)) throw new Error("Minimum royalty must be a non-negative safe integer");
  if (schedule.maximumMinor !== undefined && (!Number.isSafeInteger(schedule.maximumMinor) || schedule.maximumMinor < 0)) throw new Error("Maximum royalty must be a non-negative safe integer");
  if (schedule.minimumMinor !== undefined && schedule.maximumMinor !== undefined && schedule.minimumMinor > schedule.maximumMinor) throw new Error("Minimum royalty cannot exceed maximum royalty");
  if (schedule.minimumMinor !== undefined) amountMinor = Math.max(amountMinor, schedule.minimumMinor);
  if (schedule.maximumMinor !== undefined) amountMinor = Math.min(amountMinor, schedule.maximumMinor);
  return amountMinor;
}
export const periodTransitions: Record<string, string[]> = {
  draft: ["submitted"],
  submitted: ["approved", "disputed"],
  disputed: ["submitted"],
  approved: ["paid"],
  paid: []
};
export const canTransitionPeriod = (from: string, to: string) => periodTransitions[from]?.includes(to) ?? false;
export function isValidPeriodWindow(start: Date, end: Date) {
  return Number.isFinite(start.getTime()) && Number.isFinite(end.getTime()) && start <= end;
}
