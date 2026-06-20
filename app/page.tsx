import { ArticleList } from "@/components/ArticleList";
import { getArticles, getCategories } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [articles, categories] = await Promise.all([getArticles(), getCategories()]);

  return <ArticleList articles={articles} categories={categories} />;
}
