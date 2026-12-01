import { describe, expect, it } from "vitest";
import { canTransitionCorrectiveAction, scoreInspection } from "./assurance.js";
const questions = [
  { key: "safety", weight: 5, critical: true },
  { key: "training", weight: 3, critical: false },
  { key: "records", weight: 2, critical: false }
];
describe("inspection scoring", () => {
  it("uses weighted applicable responses and ignores not-applicable questions", () => {
    expect(scoreInspection(questions, [
      { questionKey: "safety", response: "yes" },
      { questionKey: "training", response: "no" },
      { questionKey: "records", response: "not_applicable" }
    ])).toMatchObject({ score: 63, risk: "moderate", criticalFailures: 0, applicableWeight: 8, earnedWeight: 5 });
  });
  it("elevates critical findings regardless of the overall score", () => {
    expect(scoreInspection(questions, [
      { questionKey: "safety", response: "no" },
      { questionKey: "training", response: "yes" },
      { questionKey: "records", response: "yes" }
    ])).toMatchObject({ score: 50, risk: "critical", criticalFailures: 1 });
  });
  it("rejects missing, duplicate, unknown and all-N/A answers", () => {
    expect(() => scoreInspection(questions, [{ questionKey: "safety", response: "yes" }])).toThrow();
    expect(() => scoreInspection(questions, [
      { questionKey: "safety", response: "yes" },
      { questionKey: "safety", response: "no" },
      { questionKey: "records", response: "yes" }
    ])).toThrow();
    expect(() => scoreInspection(questions, [
      { questionKey: "safety", response: "not_applicable" },
      { questionKey: "training", response: "not_applicable" },
      { questionKey: "records", response: "not_applicable" }
    ])).toThrow();
  });
});
describe("corrective action lifecycle", () => {
  it("requires verification before closure and supports controlled rework", () => {
    expect(canTransitionCorrectiveAction("open", "in_progress")).toBe(true);
    expect(canTransitionCorrectiveAction("in_progress", "submitted_for_verification")).toBe(true);
    expect(canTransitionCorrectiveAction("submitted_for_verification", "verified")).toBe(true);
    expect(canTransitionCorrectiveAction("submitted_for_verification", "rework")).toBe(true);
    expect(canTransitionCorrectiveAction("open", "closed")).toBe(false);
    expect(canTransitionCorrectiveAction("closed", "in_progress")).toBe(false);
  });
});
