import { getArticles, type ArticleSummary } from "./articles";
import { ingestSearchQuery, type IngestionResult } from "./rss/ingest";

export type SearchResult = {
  query: string;
  articles: ArticleSummary[];
  source: "supabase" | "supabase-and-live-ingest";
  ingestion?: IngestionResult;
  message?: string;
};

const minimumLocalResults = 12;
const searchLimit = 500;

export async function searchArticlesWithFallback(query: string): Promise<SearchResult> {
  const normalizedQuery = query.trim().replace(/\s+/g, " ");

  if (!normalizedQuery) {
    return {
      query: "",
      articles: [],
      source: "supabase",
      message: "Search query is required.",
    };
  }

  const localArticles = await getArticles({ query: normalizedQuery, limit: searchLimit });

  if (localArticles.length >= minimumLocalResults || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      query: normalizedQuery,
      articles: localArticles,
      source: "supabase",
      message: process.env.SUPABASE_SERVICE_ROLE_KEY
        ? undefined
        : "Live RSS fallback needs SUPABASE_SERVICE_ROLE_KEY on the server.",
    };
  }

  const ingestion = await ingestSearchQuery(normalizedQuery);
  const refreshedArticles = await getArticles({ query: normalizedQuery, limit: searchLimit });

  return {
    query: normalizedQuery,
    articles: refreshedArticles,
    source: "supabase-and-live-ingest",
    ingestion,
  };
}
