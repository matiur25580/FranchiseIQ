import { describe, expect, it } from "vitest";
import { calculateRoyalty, canTransitionPeriod, isValidPeriodWindow } from "./commercial.js";
describe("commercial operations calculations", () => {
  it("calculates basis-point royalties using integer minor currency units", () => {
    expect(calculateRoyalty({ grossSalesMinor: 1250000, netSalesMinor: 1000000, locationCount: 2, schedule: { basis: "gross_sales", rateBps: 650 } })).toBe(81250);
    expect(calculateRoyalty({ grossSalesMinor: 1250000, netSalesMinor: 1000000, locationCount: 2, schedule: { basis: "net_sales", rateBps: 650 } })).toBe(65000);
  });
  it("calculates flat per-location fees and applies agreed bounds", () => {
    expect(calculateRoyalty({ grossSalesMinor: 10000, netSalesMinor: 9000, locationCount: 3, schedule: { basis: "flat_per_location", flatAmountMinor: 2500, minimumMinor: 8000, maximumMinor: 9000 } })).toBe(8000);
  });
  it("rejects invalid amounts, rates and impossible sales totals", () => {
    expect(() => calculateRoyalty({ grossSalesMinor: -1, netSalesMinor: 0, locationCount: 1, schedule: { basis: "gross_sales", rateBps: 100 } })).toThrow();
    expect(() => calculateRoyalty({ grossSalesMinor: 10, netSalesMinor: 11, locationCount: 1, schedule: { basis: "net_sales", rateBps: 100 } })).toThrow();
    expect(() => calculateRoyalty({ grossSalesMinor: 10, netSalesMinor: 9, locationCount: 1, schedule: { basis: "gross_sales", rateBps: 10001 } })).toThrow();
  });
  it("enforces the financial period lifecycle", () => {
    expect(canTransitionPeriod("draft", "submitted")).toBe(true);
    expect(canTransitionPeriod("submitted", "approved")).toBe(true);
    expect(canTransitionPeriod("submitted", "paid")).toBe(false);
    expect(canTransitionPeriod("paid", "draft")).toBe(false);
  });
  it("validates inclusive period windows", () => {
    expect(isValidPeriodWindow(new Date("2026-01-01"), new Date("2026-01-31"))).toBe(true);
    expect(isValidPeriodWindow(new Date("2026-02-01"), new Date("2026-01-31"))).toBe(false);
  });
});
