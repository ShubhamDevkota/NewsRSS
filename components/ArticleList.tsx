import Link from "next/link";
import { hardwarePriceTracker } from "@/lib/hardwarePrices";
import { sanitizeDisplayText } from "@/lib/textSanitize";
import type { ArticleSummary, CategorySummary } from "@/lib/articles";

type ArticleListProps = {
  articles: ArticleSummary[];
  categories?: CategorySummary[];
  activeCategorySlug?: string;
  activeCategoryName?: string;
  dashboardTitle?: string;
  dashboardDescription?: string;
  searchQuery?: string;
  statusMessage?: string;
};

type CleanArticle = ArticleSummary & {
  title: string;
  source: string;
  description: string | null;
  category: string | null;
};

export function ArticleList({
  articles,
  categories = [],
  activeCategorySlug,
  activeCategoryName,
  dashboardTitle: customDashboardTitle,
  dashboardDescription,
  searchQuery = "",
  statusMessage,
}: ArticleListProps) {
  const cleanArticles = articles.map(cleanArticle);
  const popularArticles = cleanArticles.slice(0, 5);
  const dashboardTitle = customDashboardTitle ?? (activeCategoryName ? `${activeCategoryName} Intelligence` : "Latest Intelligence");
  const description = dashboardDescription ?? "Current 24-hour news stream across AI, free AI tools, hardware prices, Nepal tech, and smartphones.";

  return (
    <main className="min-h-screen bg-[#f9f9f9] text-[#1a1c1c]">
      <div className="mx-auto grid min-h-screen max-w-[1500px] grid-cols-1 border-x border-[#d8d8d8] bg-[#f9f9f9] lg:grid-cols-[220px_minmax(0,1fr)]">
        <LeftRail popularArticles={popularArticles} />

        <section className="min-w-0">
          <header className="border-b border-[#d8d8d8] px-6 py-6 md:px-10">
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-[#777]">Reports / Real-time RSS</p>
            <h1 className="text-[30px] font-black uppercase leading-none tracking-[-0.04em] md:text-[38px]">{dashboardTitle}</h1>
            <p className="mt-3 max-w-[760px] text-[13px] font-semibold leading-5 text-[#636363]">{description}</p>

            <TopControls
              categories={categories}
              activeCategorySlug={activeCategorySlug}
              searchQuery={searchQuery}
              statusMessage={statusMessage}
            />
          </header>

          <div className="px-6 py-8 md:px-10">
            {activeCategorySlug === "hardware-prices" ? <HardwarePriceTracker /> : null}

            <section>
              <div className="mb-3 flex items-end justify-between border-b-2 border-black pb-2">
                <h2 className="text-[15px] font-black uppercase tracking-[-0.02em]">News Stream</h2>
                <span className="text-[12px] font-black uppercase text-[#636363]">{cleanArticles.length} records</span>
              </div>

              {cleanArticles.length === 0 ? (
                <EmptyState activeCategoryName={activeCategoryName} />
              ) : (
                <NewsCardGrid articles={cleanArticles} />
              )}
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

function LeftRail({ popularArticles }: { popularArticles: CleanArticle[] }) {
  return (
    <aside className="border-[#d8d8d8] bg-[#f7f7f7] px-4 py-6 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r">
      <Link href="/" className="grid grid-cols-[36px_1fr] gap-3">
        <span className="flex h-9 w-9 items-center justify-center bg-black text-[24px] font-black leading-none text-white">N</span>
        <span>
          <span className="block text-[18px] font-black uppercase leading-4 tracking-[-0.06em]">News Intel<br />Desk</span>
          <span className="mt-2 block text-[13px] font-black leading-4 text-[#636363]">Global<br />Intelligence</span>
        </span>
      </Link>

      <section className="mt-16">
        <h2 className="border-b border-[#d0d0d0] pb-3 text-[13px] font-black uppercase tracking-[0.18em] text-[#7a7474]">Popular News</h2>
        {popularArticles.length === 0 ? (
          <p className="mt-5 text-[13px] font-bold text-[#636363]">No live records yet.</p>
        ) : (
          <ol className="mt-5 space-y-7">
            {popularArticles.map((article, index) => (
              <li key={article.id} className="grid grid-cols-[26px_1fr] gap-2">
                <span className="pt-0.5 text-[13px] font-black text-[#c5bebe]">{String(index + 1).padStart(2, "0")}</span>
                <a href={article.url} target="_blank" rel="noreferrer" className="line-clamp-4 text-[14px] font-black leading-[18px] tracking-[-0.02em] hover:underline">
                  {article.title}
                </a>
              </li>
            ))}
          </ol>
        )}
      </section>
    </aside>
  );
}

function TopControls({
  categories,
  activeCategorySlug,
  searchQuery,
  statusMessage,
}: {
  categories: CategorySummary[];
  activeCategorySlug?: string;
  searchQuery: string;
  statusMessage?: string;
}) {
  return (
    <div className="mt-6 border-t border-[#d8d8d8] pt-4">
      <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)] xl:items-start">
        <form action="/search" method="get" className="flex border border-[#cfcfcf] bg-white">
          <input
            name="q"
            defaultValue={searchQuery}
            placeholder="Search live articles"
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-[13px] font-bold outline-none placeholder:text-[#777]"
          />
          <button type="submit" className="border-l border-black bg-black px-4 text-[11px] font-black uppercase tracking-[0.14em] text-white hover:bg-[#333]">
            Search
          </button>
        </form>

        <nav aria-label="Categories" className="flex flex-wrap gap-2">
          <CategoryButton href="/" name="All Intelligence" active={!activeCategorySlug} />
          {categories.map((category) => (
            <CategoryButton key={category.id} href={`/category/${category.slug}`} name={category.name} active={activeCategorySlug === category.slug} />
          ))}
        </nav>
      </div>

      {statusMessage ? <p className="mt-3 text-[12px] font-black text-[#636363]">{statusMessage}</p> : null}
    </div>
  );
}

function CategoryButton({ href, name, active }: { href: string; name: string; active: boolean }) {
  const className = active
    ? "border-black bg-black !text-white"
    : "border-[#cfcfcf] bg-[#f9f9f9] text-[#1a1c1c] hover:border-black hover:bg-[#eeeeee]";

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-9 items-center justify-center border px-3 py-2 text-[12px] font-black uppercase tracking-[-0.01em] ${className}`}
      style={active ? { color: "#ffffff" } : undefined}
    >
      {name}
    </Link>
  );
}

function FeaturedNewsCard({ article }: { article: CleanArticle }) {
  const slug = slugify(article.category ?? "AI");

  return (
    <article className="border border-[#d0d0d0] bg-[#f9f9f9]">
      <a href={article.url} target="_blank" rel="noreferrer" className="block p-5 hover:bg-[#eeeeee]">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-[#d0d0d0] pb-3">
          <span className="border border-[#cfcfcf] bg-[#e8e8e8] px-2 py-1 text-[12px] font-black uppercase leading-4 tracking-[-0.02em]">{labelForSlug(slug)}</span>
          <time className="shrink-0 text-[12px] font-black leading-4 text-[#777]">{formatTime(article.published_at ?? article.created_at)} UTC</time>
        </div>
        <h2 className="line-clamp-4 text-[19px] font-black leading-[22px] tracking-[-0.03em]">{article.title}</h2>
        {article.description ? <p className="mt-5 line-clamp-4 text-[14px] font-black leading-[20px] text-[#636363]">{article.description}</p> : null}
        <div className="mt-5 border-t border-[#d0d0d0] pt-3 text-[12px] font-black uppercase text-[#777]">{article.source}</div>
      </a>
    </article>
  );
}

function NewsCardGrid({ articles }: { articles: CleanArticle[] }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {articles.map((article) => (
        <FeaturedNewsCard key={article.id} article={article} />
      ))}
    </div>
  );
}

function HardwarePriceTracker() {
  return (
    <section className="mt-8 overflow-x-auto border border-[#d0d0d0]">
      <div className="border-b border-[#d0d0d0] bg-[#eeeeee] px-4 py-3">
        <h2 className="text-[14px] font-black uppercase">Hardware Price Tracker</h2>
      </div>
      <div className="min-w-[680px]">
        <div className="grid grid-cols-[140px_1fr_1fr] text-[12px] font-black uppercase text-[#777]">
          <div className="border-b border-r border-[#d0d0d0] px-3 py-2">Component</div>
          <div className="border-b border-r border-[#d0d0d0] px-3 py-2">Segment</div>
          <div className="border-b border-[#d0d0d0] px-3 py-2">Tracking Query</div>
        </div>
        {hardwarePriceTracker.map((item) => (
          <div key={item.component} className="grid grid-cols-[140px_1fr_1fr] text-[12px] font-bold leading-4">
            <div className="border-r border-t border-[#e1e1e1] px-3 py-2 font-black">{item.component}</div>
            <div className="border-r border-t border-[#e1e1e1] px-3 py-2 text-[#636363]">{item.segment}</div>
            <div className="border-t border-[#e1e1e1] px-3 py-2 text-[#636363]">{item.trackingQuery}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function EmptyState({ activeCategoryName }: { activeCategoryName?: string }) {
  return (
    <div className="border border-[#d0d0d0] bg-white px-5 py-8 text-center text-[14px] font-black">
      No records found{activeCategoryName ? ` for ${activeCategoryName}` : ""}.
    </div>
  );
}

function cleanArticle(article: ArticleSummary): CleanArticle {
  return {
    ...article,
    title: sanitizeDisplayText(article.title),
    source: sanitizeDisplayText(article.source),
    description: article.description ? sanitizeDisplayText(article.description) : null,
    category: article.category ? sanitizeDisplayText(article.category) : null,
  };
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function labelForSlug(slug: string): string {
  const labels: Record<string, string> = {
    ai: "AI",
    "free-ai-tools": "Free AI",
    "hardware-prices": "Hardware",
    "nepal-tech": "Nepal",
    smartphones: "Mobile",
  };

  return labels[slug] ?? "Intel";
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(value));
}
