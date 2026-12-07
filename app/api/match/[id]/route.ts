import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { expectedGoals, marketProbabilities, scorelines } from "@/lib/poisson";
import { deriveOdds } from "@/lib/odds";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const fixture = await db.fixture.findUnique({ where: { id } });
    if (!fixture) return NextResponse.json({ success: false, error: "Match introuvable" }, { status: 404 });
    const lambda = expectedGoals({ homeScored: fixture.xgHome ?? 1.45, homeConceded: fixture.xgHome ?? 1.2, awayScored: fixture.xgAway ?? 1.15, awayConceded: fixture.xgAway ?? 1.2 });
    const probabilities = marketProbabilities(lambda.home, lambda.away);
    const scorelinesData = scorelines(lambda.home, lambda.away).slice(0, 10).map(s => ({ score: `${s.home}-${s.away}`, prob: s.probability, ...deriveOdds(s.probability) }));
    const option = (label: string, prob: number) => ({ label, prob, ...deriveOdds(prob) });
    return NextResponse.json({ success: true, fixture, markets: [
      { key: "1x2", label: "Issue du match", options: [option("1", probabilities["1"]), option("X", probabilities.X), option("2", probabilities["2"])] },
      { key: "ou25", label: "Plus/Moins 2,5", options: [option("over", probabilities.over25), option("under", probabilities.under25)] },
      { key: "btts", label: "Les deux équipes marquent", options: [option("yes", probabilities.bttsYes), option("no", probabilities.bttsNo)] }
    ], scorelines: scorelinesData, confidence: Math.max(probabilities["1"], probabilities.X, probabilities["2"]) }, { headers: { "Cache-Control": "s-maxage=900, stale-while-revalidate=1800" } });
  } catch { return NextResponse.json({ success: false, error: "Détail indisponible" }, { status: 503 }); }
}
