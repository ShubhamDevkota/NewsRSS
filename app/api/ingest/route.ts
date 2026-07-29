import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { acquireIngestLock } from "@/lib/rss/lock";
import { ingestRssFeeds, type IngestionResult } from "@/lib/rss/ingest";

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

  let lockAttempt;

  try {
    lockAttempt = await acquireIngestLock();
  } catch (error) {
    console.error("rss.ingest.lock_error", {
      error: error instanceof Error ? error.message : "Failed to acquire ingest lock",
    });

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to acquire ingest lock",
      },
      { status: 500 },
    );
  }

  if (!lockAttempt.acquired) {
    return NextResponse.json(
      {
        success: false,
        alreadyRunning: true,
        message: lockAttempt.message,
        lockedAt: lockAttempt.lockedAt,
        lockExpiresAt: lockAttempt.expiresAt,
      },
      { status: 409 },
    );
  }

  try {
    const refreshMode = request.nextUrl.searchParams.get("refresh");
    const result = await ingestRssFeeds(undefined, { fullRefresh: refreshMode === "full" });

    return NextResponse.json(formatIngestResponse(result));
  } catch (error) {
    console.error("rss.ingest.request_error", {
      error: error instanceof Error ? error.message : "RSS ingestion failed",
    });

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "RSS ingestion failed",
      },
      { status: 500 },
    );
  } finally {
    await lockAttempt.lock.release();
  }
}

function authorizeRequest(request: NextRequest): NextResponse | null {
  const manualSecret = process.env.INGEST_SECRET ?? process.env.INGEST_CRON_SECRET;
  const cronSecret = process.env.CRON_SECRET;
  const bearerToken = getBearerToken(request.headers.get("authorization"));
  const queryToken = request.nextUrl.searchParams.get("secret");
  const hasValidBearerToken =
    (bearerToken !== null && matchesSecret(bearerToken, manualSecret)) ||
    (bearerToken !== null && matchesSecret(bearerToken, cronSecret));
  const hasValidQueryToken = queryToken !== null && matchesSecret(queryToken, manualSecret);

  if (hasValidBearerToken || hasValidQueryToken) {
    return null;
  }

  return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
}

function getBearerToken(authorization: string | null): string | null {
  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice("Bearer ".length).trim();
}

function matchesSecret(candidate: string, secret: string | undefined): boolean {
  if (!secret || !candidate) {
    return false;
  }

  const candidateBuffer = Buffer.from(candidate);
  const secretBuffer = Buffer.from(secret);

  return candidateBuffer.length === secretBuffer.length && timingSafeEqual(candidateBuffer, secretBuffer);
}

function formatIngestResponse(result: IngestionResult) {
  return {
    success: true,
    startedAt: result.startedAt,
    finishedAt: result.finishedAt,
    feedsProcessed: result.feedsProcessed,
    articlesInserted: result.articlesInserted,
    duplicatesSkipped: result.duplicatesSkipped,
    articlesDeleted: result.articlesDeleted,
    failedFeeds: result.failedFeeds,
    duration: result.duration,
    errors: result.errors,
  };
}
