import { getSupabasePublic } from "./supabasePublic";
import { sanitizeDisplayText } from "./textSanitize";

export type ArticleSummary = {
  id: string;
  title: string;
  url: string;
  source: string;
  description: string | null;
  published_at: string | null;
  created_at: string;
  category: string | null;
  category_id: string | null;
  summary: string | null;
  summary_model: string | null;
  summary_generated_at: string | null;
  summary_status: string | null;
};

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
};

type GetArticlesOptions = {
  category?: string;
  query?: string;
  limit?: number;
  publishedWithinHours?: number;
};

const defaultArticleLimit = 500;
const defaultPublishedWithinHours = 24;
const defaultCategories: CategorySummary[] = [
  { id: "default-ai", name: "AI", slug: "ai" },
  { id: "default-free-ai-tools", name: "Free AI Tools", slug: "free-ai-tools" },
  { id: "default-hardware-prices", name: "Hardware Prices", slug: "hardware-prices" },
  { id: "default-nepal-tech", name: "Nepal Tech", slug: "nepal-tech" },
  { id: "default-smartphones", name: "Smartphones", slug: "smartphones" },
];

export async function getArticles(options: GetArticlesOptions = {}): Promise<ArticleSummary[]> {
  const supabase = getSupabasePublic();
  const category = options.category ? await resolveCategory(options.category) : null;

  if (options.category && !category) {
    return [];
  }

  let query = supabase
    .from("articles")
    .select("id,title,url,source,description,published_at,created_at,category,category_id,summary,summary_model,summary_generated_at,summary_status")
    .gte("published_at", new Date(Date.now() - (options.publishedWithinHours ?? defaultPublishedWithinHours) * 60 * 60 * 1000).toISOString())
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(options.limit ?? defaultArticleLimit);

  if (category?.id && !category.id.startsWith("default-")) {
    query = query.or(
      [
        `category_id.eq.${category.id}`,
        `category.ilike.${escapeIlikePattern(category.name)}`,
        `category.ilike.${escapeIlikePattern(category.slug)}`,
      ].join(","),
    );
  } else if (category?.name) {
    query = query.ilike("category", category.name);
  }

  const searchTerm = normalizeSearchTerm(options.query);

  if (searchTerm) {
    const pattern = `%${escapeIlikePattern(searchTerm)}%`;
    query = query.or(
      [
        `title.ilike.${pattern}`,
        `description.ilike.${pattern}`,
        `category.ilike.${pattern}`,
      ].join(","),
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch articles: ${error.message}`);
  }

  return dedupeArticleSummaries((data ?? []).map(sanitizeArticleSummary));
}

export async function getCategories(): Promise<CategorySummary[]> {
  const supabase = getSupabasePublic();
  const { data, error } = await supabase.from("categories").select("id,name,slug").order("name");

  if (error) {
    throw new Error(`Failed to fetch categories: ${error.message}`);
  }

  return mergeCategories(data ?? []);
}

export async function getCategoryBySlug(slug: string): Promise<CategorySummary | null> {
  const supabase = getSupabasePublic();
  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch category: ${error.message}`);
  }

  return data ?? defaultCategories.find((category) => category.slug === slug) ?? null;
}

async function resolveCategory(category: string): Promise<CategorySummary | null> {
  const supabase = getSupabasePublic();
  const normalizedCategory = category.trim();

  if (!normalizedCategory) {
    return null;
  }

  const normalizedSlug = normalizedCategory.toLowerCase();
  const { data: slugMatch, error: slugError } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("slug", normalizedSlug)
    .maybeSingle();

  if (slugError) {
    throw new Error(`Failed to resolve category: ${slugError.message}`);
  }

  if (slugMatch) {
    return slugMatch;
  }

  const { data: nameMatch, error: nameError } = await supabase
    .from("categories")
    .select("id,name,slug")
    .ilike("name", normalizedCategory)
    .maybeSingle();

  if (nameError) {
    throw new Error(`Failed to resolve category: ${nameError.message}`);
  }

  return nameMatch ?? defaultCategories.find((item) => item.slug === normalizedSlug || item.name.toLowerCase() === normalizedCategory.toLowerCase()) ?? null;
}

function mergeCategories(categories: CategorySummary[]): CategorySummary[] {
  const bySlug = new Map<string, CategorySummary>();

  for (const category of defaultCategories) {
    bySlug.set(category.slug, category);
  }

  for (const category of categories) {
    bySlug.set(category.slug, category);
  }

  return Array.from(bySlug.values()).sort((left, right) => left.name.localeCompare(right.name));
}


function sanitizeArticleSummary(article: ArticleSummary): ArticleSummary {
  return {
    ...article,
    title: sanitizeDisplayText(article.title),
    source: sanitizeDisplayText(article.source),
    description: article.description ? sanitizeDisplayText(article.description) : null,
    category: article.category ? sanitizeDisplayText(article.category) : null,
    summary: sanitizeSummary(article.summary),
  };
}
function sanitizeSummary(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const lines = value
    .split(/\r?\n/)
    .map((line) => sanitizeDisplayText(line))
    .filter(Boolean);

  return lines.length > 0 ? lines.join("\n") : null;
}

function dedupeArticleSummaries(articles: ArticleSummary[]): ArticleSummary[] {
  const exactHeadlines = new Set<string>();
  const seenSignatures: ArticleDedupeSignature[] = [];
  const deduped: ArticleSummary[] = [];

  for (const article of articles) {
    const signature = buildArticleDedupeSignature(article);

    if (!signature) {
      deduped.push(article);
      continue;
    }

    if (exactHeadlines.has(signature.headlineKey) || seenSignatures.some((seen) => isLikelySameStory(signature, seen))) {
      continue;
    }

    exactHeadlines.add(signature.headlineKey);
    seenSignatures.push(signature);
    deduped.push(article);
  }

  return deduped;
}

type ArticleDedupeSignature = {
  headlineKey: string;
  categoryKey: string;
  tokens: Set<string>;
};

const dedupeStopWords = new Set([
  "about",
  "after",
  "against",
  "amid",
  "among",
  "announced",
  "announces",
  "another",
  "because",
  "before",
  "being",
  "best",
  "could",
  "from",
  "into",
  "latest",
  "launch",
  "launched",
  "launches",
  "launching",
  "make",
  "makes",
  "making",
  "more",
  "news",
  "over",
  "plans",
  "price",
  "reported",
  "reportedly",
  "report",
  "says",
  "their",
  "this",
  "through",
  "update",
  "with",
  "worth",
  "would",
]);

function buildArticleDedupeSignature(article: ArticleSummary): ArticleDedupeSignature | null {
  const title = removeSourceSuffix(article.title, article.source);
  const headlineKey = normalizeDedupeText(title);

  if (!headlineKey) {
    return null;
  }

  const tokens = tokenizeForDedupe(`${title} ${article.description ?? ""}`);

  if (tokens.size < 4) {
    return null;
  }

  return {
    headlineKey,
    categoryKey: normalizeDedupeText(article.category ?? ""),
    tokens,
  };
}

function removeSourceSuffix(title: string, source: string): string {
  const sourceName = source.trim();

  if (!sourceName) {
    return title;
  }

  return title.replace(new RegExp(`\\s[-\\u2013\\u2014|:]\\s*${escapeRegExp(sourceName)}\\s*$`, "i"), "").trim();
}

function normalizeDedupeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenizeForDedupe(value: string): Set<string> {
  return new Set(
    normalizeDedupeText(value)
      .split(" ")
      .filter((token) => token.length > 2 && !dedupeStopWords.has(token)),
  );
}

function isLikelySameStory(left: ArticleDedupeSignature, right: ArticleDedupeSignature): boolean {
  if (left.categoryKey && right.categoryKey && left.categoryKey !== right.categoryKey) {
    return false;
  }

  let sharedTokens = 0;

  for (const token of left.tokens) {
    if (right.tokens.has(token)) {
      sharedTokens += 1;
    }
  }

  if (sharedTokens < 4) {
    return false;
  }

  const smallerTokenCount = Math.min(left.tokens.size, right.tokens.size);
  const overlapRatio = sharedTokens / smallerTokenCount;

  return overlapRatio >= 0.64;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeSearchTerm(query?: string): string {
  return query?.trim().replace(/\s+/g, " ") ?? "";
}

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}
