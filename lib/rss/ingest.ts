import { getSupabaseAdmin } from "../supabaseAdmin";
import { categorizeArticle, slugifyCategory } from "./categorize";
import { buildSearchFeeds, rssFeeds, type RssFeed } from "./feeds";
import { parseFeedXml, type ParsedRssArticle } from "./parser";
import { geminiSummaryModel, summarizeArticleWithGemini } from "./summarize";

type DatabaseArticleInsert = {
  title: string;
  url: string;
  source: string;
  source_id: string;
  description: string | null;
  published_at: string | null;
  category: string;
  category_id: string | null;
  full_content: string | null;
  summary_status: string;
};

type FeedIngestionResult = {
  feed: string;
  articlesFetched: number;
  articlesInserted: number;
  duplicatesSkipped: number;
  summariesCompleted: number;
  summariesFailed: number;
  summariesSkipped: number;
  error?: string;
};

type InsertedArticle = {
  id: string;
  title: string;
  source: string;
  full_content: string | null;
  summary: string | null;
  summary_status: string | null;
};

type ArticleInsertResult = {
  inserted: number;
  articles: InsertedArticle[];
};

type SummaryIngestionResult = {
  completed: number;
  failed: number;
  skipped: number;
};

type IngestOptions = {
  fullRefresh?: boolean;
  cleanupOlderThanHours?: number;
};

export type IngestionResult = {
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  duration: string;
  feedsProcessed: number;
  articlesFetched: number;
  articlesInserted: number;
  duplicatesSkipped: number;
  articlesDeleted: number;
  failedFeeds: number;
  summariesCompleted: number;
  summariesFailed: number;
  summariesSkipped: number;
  errors: string[];
  feeds: FeedIngestionResult[];
  fetched: number;
  inserted: number;
  skipped: number;
  deleted: number;
};

const fetchTimeoutMs = 20_000;
const insertBatchSize = 100;
const maxArticlesPerFeed = 100;
const defaultCleanupOlderThanHours = 24;

export async function ingestRssFeeds(
  feeds: RssFeed[] = rssFeeds,
  options: IngestOptions = {},
): Promise<IngestionResult> {
  const startedAtMs = Date.now();
  const startedAt = new Date(startedAtMs).toISOString();
  const errors: string[] = [];

  logIngestion("start", {
    startedAt,
    feedsRequested: feeds.length,
    fullRefresh: options.fullRefresh === true,
  });

  try {
    const preIngestDeleted = options.fullRefresh ? await deleteAllArticles() : 0;
    const results: FeedIngestionResult[] = [];

    for (const feed of feeds) {
      const feedResult = await ingestFeed(feed);
      results.push(feedResult);

      if (feedResult.error) {
        errors.push(`${feed.name}: ${feedResult.error}`);
      }
    }

    const expiredDeleted = await deleteArticlesOlderThanHours(
      options.cleanupOlderThanHours ?? defaultCleanupOlderThanHours,
    );
    const result = buildIngestionResult(startedAt, startedAtMs, results, preIngestDeleted + expiredDeleted, errors);

    logIngestion("finish", {
      startedAt: result.startedAt,
      finishedAt: result.finishedAt,
      feedsProcessed: result.feedsProcessed,
      articlesInserted: result.articlesInserted,
      duplicatesSkipped: result.duplicatesSkipped,
      articlesDeleted: result.articlesDeleted,
      duration: result.duration,
      failedFeeds: result.failedFeeds,
      summariesCompleted: result.summariesCompleted,
      summariesFailed: result.summariesFailed,
      summariesSkipped: result.summariesSkipped,
      errors: result.errors,
    });

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown ingestion error";

    logIngestion("error", {
      startedAt,
      finishedAt: new Date().toISOString(),
      duration: formatDuration(Date.now() - startedAtMs),
      error: message,
    });

    throw error;
  }
}

export async function ingestSearchQuery(query: string): Promise<IngestionResult> {
  return ingestRssFeeds(buildSearchFeeds(query), { cleanupOlderThanHours: defaultCleanupOlderThanHours });
}

async function ingestFeed(feed: RssFeed): Promise<FeedIngestionResult> {
  try {
    const xml = await fetchFeedXml(feed);
    const parsedArticles = dedupeParsedArticles(parseFeedXml(xml, feed.name))
      .filter(isPublishedWithinLast24Hours)
      .filter(isEnglishArticle)
      .filter((article) => matchesRequiredTerms(article, feed.requiredTerms))
      .slice(0, maxArticlesPerFeed);
    const articleRows = await buildArticleRows(feed, parsedArticles);
    const existingUrls = await getExistingArticleUrls(articleRows.map((article) => article.url));
    const newRows = articleRows.filter((article) => !existingUrls.has(article.url));
    const insertResult = await insertArticles(newRows);
    const summaryResult = await summarizeInsertedArticles(insertResult.articles);

    return {
      feed: feed.name,
      articlesFetched: parsedArticles.length,
      articlesInserted: insertResult.inserted,
      duplicatesSkipped: articleRows.length - insertResult.inserted,
      summariesCompleted: summaryResult.completed,
      summariesFailed: summaryResult.failed,
      summariesSkipped: summaryResult.skipped,
    };
  } catch (error) {
    return {
      feed: feed.name,
      articlesFetched: 0,
      articlesInserted: 0,
      duplicatesSkipped: 0,
      summariesCompleted: 0,
      summariesFailed: 0,
      summariesSkipped: 0,
      error: error instanceof Error ? error.message : "Unknown ingestion error",
    };
  }
}

async function deleteAllArticles(): Promise<number> {
  const supabase = getSupabaseAdmin();
  const { count, error } = await supabase
    .from("articles")
    .delete({ count: "exact" })
    .not("id", "is", null);

  if (error) {
    throw new Error(`Article refresh delete failed: ${error.message}`);
  }

  return count ?? 0;
}

async function deleteArticlesOlderThanHours(hours: number): Promise<number> {
  const supabase = getSupabaseAdmin();
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  const { count, error } = await supabase
    .from("articles")
    .delete({ count: "exact" })
    .lt("created_at", cutoff);

  if (error) {
    throw new Error(`Article cleanup failed: ${error.message}`);
  }

  return count ?? 0;
}

async function fetchFeedXml(feed: RssFeed): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), fetchTimeoutMs);

  try {
    const response = await fetch(feed.url, {
      cache: "no-store",
      headers: {
        accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
        "user-agent": "TechNewsAggregator/1.0 (+https://example.com)",
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Feed request failed with ${response.status}`);
    }

    return response.text();
  } finally {
    clearTimeout(timeout);
  }
}

async function buildArticleRows(feed: RssFeed, articles: ParsedRssArticle[]): Promise<DatabaseArticleInsert[]> {
  const defaultCategory = await upsertCategory(feed.defaultCategory);
  const sourceId = await upsertSource(feed, defaultCategory.id);
  const categoryCache = new Map<string, { id: string; name: string }>([
    [feed.defaultCategory, defaultCategory],
  ]);
  const rows: DatabaseArticleInsert[] = [];

  for (const article of articles) {
    const categoryName = categorizeArticle({
      title: article.title,
      description: article.description,
      sourceName: article.sourceName,
      defaultCategory: feed.defaultCategory,
    });
    const category = categoryCache.get(categoryName) ?? (await upsertCategory(categoryName));

    categoryCache.set(categoryName, category);
    rows.push({
      title: article.title,
      url: article.url,
      source: article.sourceName || feed.name,
      source_id: sourceId,
      description: article.description,
      published_at: article.publishedAt,
      category: category.name,
      category_id: category.id,
      full_content: article.fullContent,
      summary_status: article.fullContent?.trim() ? "pending" : "skipped",
    });
  }

  return rows;
}

async function upsertCategory(name: string): Promise<{ id: string; name: string }> {
  const supabase = getSupabaseAdmin();
  const slug = slugifyCategory(name);
  const { data, error } = await supabase
    .from("categories")
    .upsert({ name, slug }, { onConflict: "slug" })
    .select("id,name")
    .single();

  if (error) {
    throw new Error(`Category upsert failed: ${error.message}`);
  }

  return data;
}

async function upsertSource(feed: RssFeed, categoryId: string): Promise<string> {
  const supabase = getSupabaseAdmin();
  const sourcePayload = {
    name: feed.name,
    base_url: feed.baseUrl,
    category: feed.defaultCategory,
    category_id: categoryId,
  };

  const { data: existingByName, error: nameLookupError } = await supabase
    .from("sources")
    .select("id")
    .eq("name", feed.name)
    .maybeSingle();

  if (nameLookupError) {
    throw new Error(`Source lookup failed: ${nameLookupError.message}`);
  }

  if (existingByName?.id) {
    const { error: updateError } = await supabase.from("sources").update(sourcePayload).eq("id", existingByName.id);

    if (updateError) {
      throw new Error(`Source update failed: ${updateError.message}`);
    }

    return existingByName.id;
  }

  const { data, error } = await supabase
    .from("sources")
    .upsert(sourcePayload, { onConflict: "base_url" })
    .select("id")
    .single();

  if (error) {
    throw new Error(`Source upsert failed: ${error.message}`);
  }

  return data.id;
}

async function getExistingArticleUrls(urls: string[]): Promise<Set<string>> {
  if (urls.length === 0) {
    return new Set();
  }

  const supabase = getSupabaseAdmin();
  const existingUrls = new Set<string>();

  for (const chunk of chunkArray(urls, insertBatchSize)) {
    const { data, error } = await supabase.from("articles").select("url").in("url", chunk);

    if (error) {
      throw new Error(`Article deduplication lookup failed: ${error.message}`);
    }

    for (const row of data ?? []) {
      existingUrls.add(row.url);
    }
  }

  return existingUrls;
}

async function insertArticles(rows: DatabaseArticleInsert[]): Promise<ArticleInsertResult> {
  if (rows.length === 0) {
    return { inserted: 0, articles: [] };
  }

  const supabase = getSupabaseAdmin();
  const insertedArticles: InsertedArticle[] = [];

  for (const chunk of chunkArray(rows, insertBatchSize)) {
    const { data, error } = await supabase
      .from("articles")
      .upsert(chunk, { onConflict: "url", ignoreDuplicates: true })
      .select("id,title,source,full_content,summary,summary_status");

    if (error) {
      throw new Error(`Article insert failed: ${error.message}`);
    }

    insertedArticles.push(...((data ?? []) as InsertedArticle[]));
  }

  return { inserted: insertedArticles.length, articles: insertedArticles };
}

async function summarizeInsertedArticles(articles: InsertedArticle[]): Promise<SummaryIngestionResult> {
  const result: SummaryIngestionResult = { completed: 0, failed: 0, skipped: 0 };

  for (const article of articles) {
    if (article.summary?.trim()) {
      result.skipped += 1;
      continue;
    }

    if (!article.full_content?.trim()) {
      result.skipped += 1;
      continue;
    }

    try {
      const summary = await summarizeArticleWithGemini({
        title: article.title,
        source: article.source,
        fullContent: article.full_content,
      });
      await updateArticleSummary(article.id, {
        summary,
        summary_model: geminiSummaryModel,
        summary_generated_at: new Date().toISOString(),
        summary_status: "completed",
      });
      result.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gemini summarization failed";

      console.error("rss.ingest.summary_error", {
        articleId: article.id,
        title: article.title,
        error: message,
      });
      await updateArticleSummary(article.id, {
        summary_status: "failed",
      });
      result.failed += 1;
    }
  }

  return result;
}

async function updateArticleSummary(
  articleId: string,
  values: {
    summary?: string;
    summary_model?: string;
    summary_generated_at?: string;
    summary_status: string;
  },
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("articles").update(values).eq("id", articleId);

  if (error) {
    console.error("rss.ingest.summary_update_error", {
      articleId,
      error: error.message,
    });
  }
}

function buildIngestionResult(
  startedAt: string,
  startedAtMs: number,
  results: FeedIngestionResult[],
  deleted: number,
  errors: string[],
): IngestionResult {
  const durationMs = Date.now() - startedAtMs;
  const articlesFetched = results.reduce((total, result) => total + result.articlesFetched, 0);
  const articlesInserted = results.reduce((total, result) => total + result.articlesInserted, 0);
  const duplicatesSkipped = results.reduce((total, result) => total + result.duplicatesSkipped, 0);
  const summariesCompleted = results.reduce((total, result) => total + result.summariesCompleted, 0);
  const summariesFailed = results.reduce((total, result) => total + result.summariesFailed, 0);
  const summariesSkipped = results.reduce((total, result) => total + result.summariesSkipped, 0);

  return {
    startedAt,
    finishedAt: new Date().toISOString(),
    durationMs,
    duration: formatDuration(durationMs),
    feedsProcessed: results.length,
    articlesFetched,
    articlesInserted,
    duplicatesSkipped,
    articlesDeleted: deleted,
    failedFeeds: results.filter((result) => result.error).length,
    summariesCompleted,
    summariesFailed,
    summariesSkipped,
    errors,
    feeds: results,
    fetched: articlesFetched,
    inserted: articlesInserted,
    skipped: duplicatesSkipped,
    deleted,
  };
}

function logIngestion(event: "start" | "finish" | "error", details: Record<string, unknown>): void {
  const logger = event === "error" ? console.error : console.log;

  logger(`rss.ingest.${event}`, details);
}

function formatDuration(durationMs: number): string {
  return `${(durationMs / 1000).toFixed(1)}s`;
}

function isPublishedWithinLast24Hours(article: ParsedRssArticle): boolean {
  if (!article.publishedAt) {
    return false;
  }

  const publishedAt = Date.parse(article.publishedAt);

  if (Number.isNaN(publishedAt)) {
    return false;
  }

  const now = Date.now();
  const twentyFourHoursMs = 24 * 60 * 60 * 1000;

  return publishedAt <= now && now - publishedAt <= twentyFourHoursMs;
}
function isEnglishArticle(article: ParsedRssArticle): boolean {
  const text = [article.title, article.description].filter(Boolean).join(" ").trim();

  if (!text) {
    return false;
  }

  if (/[\u0900-\u097F\u0600-\u06FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(text)) {
    return false;
  }

  const letters = text.match(/[A-Za-z]/g)?.length ?? 0;
  const nonSpaceCharacters = text.replace(/\s/g, "").length;
  const englishSignals = /\b(the|and|for|with|from|new|latest|update|price|free|ai|phone|laptop|nepal)\b/i.test(text);

  return nonSpaceCharacters > 0 && letters / nonSpaceCharacters >= 0.65 && englishSignals;
}
function matchesRequiredTerms(article: ParsedRssArticle, requiredTerms?: string[]): boolean {
  if (!requiredTerms?.length) {
    return true;
  }

  const haystack = [article.title, article.description, article.fullContent]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return requiredTerms.some((term) => haystack.includes(term.toLowerCase()));
}
function dedupeParsedArticles(articles: ParsedRssArticle[]): ParsedRssArticle[] {
  const seenUrls = new Set<string>();
  const deduped: ParsedRssArticle[] = [];

  for (const article of articles) {
    if (!seenUrls.has(article.url)) {
      seenUrls.add(article.url);
      deduped.push(article);
    }
  }

  return deduped;
}

function chunkArray<T>(values: T[], size: number): T[][] {
  const chunks: T[][] = [];

  for (let index = 0; index < values.length; index += size) {
    chunks.push(values.slice(index, index + size));
  }

  return chunks;
}
