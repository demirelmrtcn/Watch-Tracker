import { searchMedia } from "@/lib/tmdb";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  const type = req.nextUrl.searchParams.get("type") as "movie" | "tv" | undefined;

  if (!q.trim()) {
    return NextResponse.json({ results: [] });
  }

  console.log("API KEY IS:", process.env.TMDB_API_KEY ? "EXISTS" : "UNDEFINED");

  const results = await searchMedia(q, type || undefined);
  return NextResponse.json({ results: results.slice(0, 12) });
}
