import { NextRequest, NextResponse } from "next/server";
import { ingestRssFeeds } from "@/lib/rss/ingest";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  return handleIngestRequest(request);
}

export async function POST(request: NextRequest) {
  return handleIngestRequest(request);
}

async function handleIngestRequest(request: NextRequest) {
  const authError = authorizeRequest(request);

  if (authError) {
    return authError;
  }

  try {
    const refreshMode = request.nextUrl.searchParams.get("refresh");
    const forceRefresh = refreshMode !== "prune";
    const result = await ingestRssFeeds(undefined, { forceRefresh });

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "RSS ingestion failed",
      },
      { status: 500 },
    );
  }
}

function authorizeRequest(request: NextRequest): NextResponse | null {
  const cronSecret = process.env.INGEST_CRON_SECRET ?? process.env.CRON_SECRET;

  if (!cronSecret) {
    return null;
  }

  const authorization = request.headers.get("authorization");
  const bearerToken = authorization?.startsWith("Bearer ") ? authorization.slice("Bearer ".length) : null;
  const queryToken = request.nextUrl.searchParams.get("secret");

  if (bearerToken === cronSecret || queryToken === cronSecret) {
    return null;
  }

  return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}
