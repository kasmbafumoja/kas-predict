import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const vercelCron = req.headers.get("x-vercel-cron");
  const auth = req.headers.get("authorization");
  const authorized = vercelCron !== null || (process.env.CRON_SECRET && auth === `Bearer ${process.env.CRON_SECRET}`);
  if (!authorized) return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  return NextResponse.json({ success: true, graded: 0, message: "Le job de notation est prêt à recevoir les fixtures terminées." });
}
