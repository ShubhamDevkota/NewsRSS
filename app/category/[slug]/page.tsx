import { notFound } from "next/navigation";
import { ArticleList } from "@/components/ArticleList";
import { getArticles, getCategories, getCategoryBySlug } from "@/lib/articles";

export const dynamic = "force-dynamic";

type CategoryPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const [articles, categories] = await Promise.all([getArticles({ category: slug }), getCategories()]);

  return (
    <ArticleList
      articles={articles}
      categories={categories}
      activeCategorySlug={slug}
      activeCategoryName={category.name}
    />
  );
}
