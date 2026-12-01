export type InspectionQuestion = { key: string; weight: number; critical: boolean };
export type InspectionAnswer = { questionKey: string; response: "yes" | "no" | "not_applicable" };
export function scoreInspection(questions: InspectionQuestion[], answers: InspectionAnswer[]) {
  if (!questions.length || answers.length !== questions.length) throw new Error("Every inspection question must have exactly one answer");
  const questionKeys = new Set(questions.map(question => question.key));
  if (questionKeys.size !== questions.length || new Set(answers.map(answer => answer.questionKey)).size !== answers.length) throw new Error("Inspection question keys must be unique");
  if (answers.some(answer => !questionKeys.has(answer.questionKey))) throw new Error("An answer references an unknown question");
  const byKey = new Map(answers.map(answer => [answer.questionKey, answer]));
  let applicableWeight = 0;
  let earnedWeight = 0;
  let criticalFailures = 0;
  for (const question of questions) {
    if (!Number.isSafeInteger(question.weight) || question.weight < 1 || question.weight > 100) throw new Error("Question weight must be between 1 and 100");
    const answer = byKey.get(question.key)!;
    if (answer.response === "not_applicable") continue;
    applicableWeight += question.weight;
    if (answer.response === "yes") earnedWeight += question.weight;
    if (answer.response === "no" && question.critical) criticalFailures += 1;
  }
  if (!applicableWeight) throw new Error("At least one inspection question must be applicable");
  const score = Math.round((earnedWeight / applicableWeight) * 100);
  const risk = criticalFailures > 0 ? "critical" : score < 60 ? "high" : score < 80 ? "moderate" : "low";
  return { score, risk, criticalFailures, applicableWeight, earnedWeight };
}
export const correctiveActionTransitions: Record<string, string[]> = {
  open: ["in_progress"],
  in_progress: ["submitted_for_verification"],
  submitted_for_verification: ["verified", "rework"],
  rework: ["in_progress"],
  verified: ["closed"],
  closed: []
};
export const canTransitionCorrectiveAction = (from: string, to: string) => correctiveActionTransitions[from]?.includes(to) ?? false;
