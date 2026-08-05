# Tech News RSS Ingestion

## Automatic RSS Refresh

Vercel Cron calls `GET /api/ingest` once per day from the production deployment. The cron entry is defined in `vercel.json`:

```json
{
  "path": "/api/ingest",
  "schedule": "15 23 * * *"
}
```

Vercel cron schedules are UTC. Nepal Time is UTC+05:45, so `23:15 UTC` is `05:00` in Asia/Kathmandu on the next calendar day.

Vercel sends `Authorization: Bearer $CRON_SECRET` when `CRON_SECRET` is configured in the Vercel project. The ingest route accepts that bearer token for cron runs.

## Manual Refresh

Manual refresh uses the same endpoint and requires `INGEST_SECRET`.

Recommended local or production manual request:

```bash
curl -H "Authorization: Bearer $INGEST_SECRET" https://your-domain.vercel.app/api/ingest
```

The route also keeps backward-compatible query-string access for manual refresh:

```bash
curl "https://your-domain.vercel.app/api/ingest?secret=$INGEST_SECRET"
```

Use the header form whenever possible so the secret is not stored in URLs, browser history, or logs.

A successful response looks like:

```json
{
  "success": true,
  "startedAt": "2026-07-29T23:15:00.000Z",
  "finishedAt": "2026-07-29T23:15:04.300Z",
  "feedsProcessed": 14,
  "articlesInserted": 52,
  "duplicatesSkipped": 38,
  "articlesDeleted": 6,
  "failedFeeds": 0,
  "duration": "4.3s",
  "errors": []
}
```

For a full manual rebuild, call:

```bash
curl -H "Authorization: Bearer $INGEST_SECRET" "https://your-domain.vercel.app/api/ingest?refresh=full"
```


## AI Summaries

New RSS articles are summarized during ingestion with the Gemini API. The summarizer only runs for newly inserted articles, never for existing rows, and it skips rows where `full_content` is empty or `summary` already exists.

The Gemini request uses `GEMINI_API_KEY` and the Flash model configured in `lib/rss/summarize.ts`. Gemini is prompted to return a clear one-line title followed by a neutral 3-4 sentence summary paragraph.

Summary results are stored on `public.articles`:

- `summary`: the title and summary returned by Gemini.
- `summary_model`: the Gemini model used for the summary.
- `summary_generated_at`: the timestamp when the summary was saved.
- `summary_status`: `pending`, `completed`, `failed`, or `skipped`.

If summarization fails, RSS ingestion continues. The article is marked with `summary_status = "failed"`, and the error is logged as `rss.ingest.summary_error`.

## Duplicate Protection

The ingest route uses a Supabase-backed lease lock in `public.ingest_locks`. If cron and manual refresh are triggered at the same time, the first request inserts the lock row and runs. The second request receives HTTP `409` with `alreadyRunning: true` instead of starting another ingest.

Expired lock rows are removed before a new lock is acquired. The lock lease is 15 minutes, which prevents permanent blocking if a serverless invocation exits unexpectedly.

## Cleanup

After every completed ingest run, the pipeline deletes articles older than 24 hours from `public.articles`. If cleanup fails, the endpoint returns an error and logs the failure.

## Required Environment Variables

```bash
INGEST_SECRET=
CRON_SECRET=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
GEMINI_API_KEY=
```

- `INGEST_SECRET`: manual refresh secret used in the bearer header or `?secret=` query string.
- `CRON_SECRET`: Vercel Cron secret; Vercel sends this automatically in the `Authorization` header.
- `SUPABASE_URL`: Supabase project URL for server-side service-role operations.
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service-role key used by ingestion, cleanup, and lock writes.
- `NEXT_PUBLIC_SUPABASE_URL`: public Supabase URL used by client/public data reads.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: public anon key for Supabase reads.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: publishable key kept for compatibility with the existing public client setup.
- `GEMINI_API_KEY`: Google AI Studio API key used server-side to generate article summaries.

## Deploy

1. Apply the Supabase migration in `supabase/migrations/20260729050000_create_ingest_locks.sql`.
2. Set all required environment variables in Vercel Project Settings.
3. Deploy to production with `vercel deploy --prod` or your connected Git workflow.
4. Confirm the Cron Jobs page shows `/api/ingest` with schedule `15 23 * * *`.
5. Trigger a manual refresh once and inspect Vercel function logs for `rss.ingest.start`, `rss.ingest.finish`, and any `rss.ingest.summary_error` entries.
6. Confirm new article summaries are written to `public.articles.summary` with `summary_status = "completed"`.

## Test Locally

1. Copy `.env.example` to `.env.local` and fill in real Supabase and secret values.
2. Apply `supabase/migrations/20260729050000_create_ingest_locks.sql` to the target Supabase database.
3. Start the app:

```bash
npm run dev
```

4. Test unauthorized rejection:

```bash
curl -i http://localhost:3000/api/ingest
```

Expected: HTTP `401`.

5. Test manual refresh:

```bash
curl -i -H "Authorization: Bearer $INGEST_SECRET" http://localhost:3000/api/ingest
```

Expected: HTTP `200` with `success: true` and ingest counts.

6. Test duplicate protection by starting two requests at nearly the same time:

```bash
curl -H "Authorization: Bearer $INGEST_SECRET" http://localhost:3000/api/ingest &
curl -i -H "Authorization: Bearer $INGEST_SECRET" http://localhost:3000/api/ingest
```

Expected: one request runs; the overlapping request returns HTTP `409` with `alreadyRunning: true`.
