import { getSupabaseAdmin } from "../supabaseAdmin";
import { categorizeArticle, slugifyCategory } from "./categorize";
import { buildSearchFeeds, rssFeeds, type RssFeed } from "./feeds";
import { parseFeedXml, type ParsedRssArticle } from "./parser";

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
};

type FeedIngestionResult = {
  feed: string;
  fetched: number;
  inserted: number;
  skipped: number;
  error?: string;
};

type IngestOptions = {
  forceRefresh?: boolean;
  pruneOlderThanHours?: number;
};

export type IngestionResult = {
  startedAt: string;
  finishedAt: string;
  fetched: number;
  inserted: number;
  skipped: number;
  deleted: number;
  failedFeeds: number;
  feeds: FeedIngestionResult[];
};

const fetchTimeoutMs = 20_000;
const insertBatchSize = 100;
const maxArticlesPerFeed = 100;
const defaultPruneOlderThanHours = 24;

export async function ingestRssFeeds(
  feeds: RssFeed[] = rssFeeds,
  options: IngestOptions = {},
): Promise<IngestionResult> {
  const startedAt = new Date().toISOString();
  const deleted = await refreshArticleDataset(options);
  const results: FeedIngestionResult[] = [];

  for (const feed of feeds) {
    results.push(await ingestFeed(feed));
  }

  return buildIngestionResult(startedAt, results, deleted);
}

export async function ingestSearchQuery(query: string): Promise<IngestionResult> {
  return ingestRssFeeds(buildSearchFeeds(query), { pruneOlderThanHours: defaultPruneOlderThanHours });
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
    const inserted = await insertArticles(newRows);

    return {
      feed: feed.name,
      fetched: parsedArticles.length,
      inserted,
      skipped: parsedArticles.length - inserted,
    };
  } catch (error) {
    return {
      feed: feed.name,
      fetched: 0,
      inserted: 0,
      skipped: 0,
      error: error instanceof Error ? error.message : "Unknown ingestion error",
    };
  }
}

async function refreshArticleDataset(options: IngestOptions): Promise<number> {
  if (options.forceRefresh) {
    return deleteAllArticles();
  }

  return deleteArticlesOlderThanHours(options.pruneOlderThanHours ?? defaultPruneOlderThanHours);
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

async function insertArticles(rows: DatabaseArticleInsert[]): Promise<number> {
  if (rows.length === 0) {
    return 0;
  }

  const supabase = getSupabaseAdmin();
  let inserted = 0;

  for (const chunk of chunkArray(rows, insertBatchSize)) {
    const { data, error } = await supabase
      .from("articles")
      .upsert(chunk, { onConflict: "url", ignoreDuplicates: true })
      .select("id");

    if (error) {
      throw new Error(`Article insert failed: ${error.message}`);
    }

    inserted += data?.length ?? 0;
  }

  return inserted;
}

function buildIngestionResult(startedAt: string, results: FeedIngestionResult[], deleted: number): IngestionResult {
  return {
    startedAt,
    finishedAt: new Date().toISOString(),
    fetched: results.reduce((total, result) => total + result.fetched, 0),
    inserted: results.reduce((total, result) => total + result.inserted, 0),
    skipped: results.reduce((total, result) => total + result.skipped, 0),
    deleted,
    failedFeeds: results.filter((result) => result.error).length,
    feeds: results,
  };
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
