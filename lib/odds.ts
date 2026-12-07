export type DerivedOdds = { odds: number; source: "model" | "market" };
export function deriveOdds(probability: number): DerivedOdds {
  const safe = Math.max(0.0001, Math.min(1, probability));
  const odds = Math.max(1.01, Math.min(99, Math.round((1 / safe) * 1.06 * 100) / 100));
  return { odds, source: "model" };
}
