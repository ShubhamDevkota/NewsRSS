import { ArticleList } from "@/components/ArticleList";
import { getCategories } from "@/lib/articles";
import { searchArticlesWithFallback } from "@/lib/search";

export const dynamic = "force-dynamic";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const [result, categories] = await Promise.all([searchArticlesWithFallback(q), getCategories()]);
  const title = result.query ? `Search: ${result.query}` : "Search Intelligence";
  const description = result.query
    ? `Searches Supabase first, then pulls targeted live RSS and Reddit feeds if the local database has too few results.`
    : "Search the stored intelligence database and targeted live feeds.";

  return (
    <ArticleList
      articles={result.articles}
      categories={categories}
      dashboardTitle={title}
      dashboardDescription={description}
      searchQuery={result.query}
      statusMessage={result.message}
    />
  );
}
