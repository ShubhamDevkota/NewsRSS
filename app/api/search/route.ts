import { NextRequest, NextResponse } from "next/server";
import { searchArticlesWithFallback } from "@/lib/search";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";

  try {
    const result = await searchArticlesWithFallback(query);

    return NextResponse.json({
      ok: true,
      count: result.articles.length,
      ...result,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Search failed",
      },
      { status: 500 },
    );
  }
}
