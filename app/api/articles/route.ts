import { NextRequest, NextResponse } from "next/server";
import { getArticles } from "@/lib/articles";
import { sanitizeDisplayText } from "@/lib/textSanitize";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") ?? undefined;
  const query = request.nextUrl.searchParams.get("q") ?? undefined;

  try {
    const articles = (await getArticles({ category, query })).map((article) => ({
      ...article,
      title: sanitizeDisplayText(article.title),
      source: sanitizeDisplayText(article.source),
      description: article.description ? sanitizeDisplayText(article.description) : null,
    }));

    return NextResponse.json({
      ok: true,
      count: articles.length,
      articles,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to load articles",
      },
      { status: 500 },
    );
  }
}
