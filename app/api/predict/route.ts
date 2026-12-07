import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { predictInput } from "@/lib/validation";
import { expectedGoals, marketProbabilities, scorelines } from "@/lib/poisson";
import { writeAnalysis } from "@/lib/ai";
import { db } from "@/lib/db";
import { limited } from "@/lib/ratelimit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ success: false, error: "Trop de demandes. Réessaie dans une minute." }, { status: 429, headers: { "Retry-After": "60" } });
  try {
    const input = predictInput.parse(await req.json());
    let fixture: any = null;
    if (input.fixtureId) fixture = await db.fixture.findUnique({ where: { id: input.fixtureId } });
    if (!fixture && input.match) {
      const [home, away] = input.match.split(/\s+vs?\s+/i);
      if (!home || !away) return NextResponse.json({ success: false, error: "Format attendu : équipe 1 vs équipe 2" }, { status: 400 });
      fixture = { id: `manual-${Date.now()}`, home: home.trim(), away: away.trim(), league: "Match saisi", xgHome: null, xgAway: null };
    }
    if (!fixture) return NextResponse.json({ success: false, error: "Match introuvable" }, { status: 404 });
    const normalized = `${fixture.home}-${fixture.away}`.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const calculate = unstable_cache(async () => {
      const lambda = expectedGoals({ homeScored: fixture.xgHome ?? 1.45, homeConceded: fixture.xgHome ?? 1.2, awayScored: fixture.xgAway ?? 1.15, awayConceded: fixture.xgAway ?? 1.2 });
      const markets = marketProbabilities(lambda.home, lambda.away);
      const lines = scorelines(lambda.home, lambda.away).slice(0, 8).map(s => ({ score: `${s.home}-${s.away}`, prob: s.probability }));
      return { lambda, markets, lines };
    }, ["predict", normalized], { revalidate: 900 })();
    const { lambda, markets, lines } = await calculate;
    const analysis = await writeAnalysis({ match: `${fixture.home} vs ${fixture.away}`, lambda, markets, scorelines: lines });
    return NextResponse.json({ success: true, prediction: { id: `pred-${Date.now()}`, fixtureId: fixture.id, confidence: Math.max(markets["1"], markets.X, markets["2"]), analysis, scorelines: lines, markets, modelVersion: "poisson-dixon-coles-v1", generatedAt: new Date().toISOString() } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Données de prédiction invalides" }, { status: 400 });
  }
}
