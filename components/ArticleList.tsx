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
  summary: string | null;
};

const categoryIcons: Record<string, string> = {
  all: "dynamic_feed",
  ai: "psychology",
  "free-ai-tools": "auto_awesome",
  "hardware-prices": "memory",
  "nepal-tech": "lan",
  smartphones: "smartphone",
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
  const dashboardTitle =
    customDashboardTitle ?? (activeCategoryName ? `${activeCategoryName} Intelligence` : "Latest Intelligence");
  const description =
    dashboardDescription ??
    "Current 24-hour news stream across AI, hardware, regional tech sectors, and mobile telecommunications.";
  const recordCount = cleanArticles.length;

  return (
    <div className="flex min-h-screen flex-col bg-surface md:h-screen md:overflow-hidden">
      <SiteHeader />

      <div className="flex w-full flex-1 md:min-h-0">
        <DesktopSidebar
          categories={categories}
          activeCategorySlug={activeCategorySlug}
          recordCount={recordCount}
        />

        <main className="min-w-0 flex-1 bg-surface-container-lowest pb-20 md:overflow-y-auto md:pb-0">
          <div className="px-margin-mobile py-8 md:px-margin-desktop md:py-10">
            <FeedHeader
              title={dashboardTitle}
              description={description}
              recordCount={recordCount}
              statusMessage={statusMessage}
              searchQuery={searchQuery}
            />

            {activeCategorySlug === "hardware-prices" ? <HardwarePriceTracker /> : null}

            <div className="flex flex-col">
              {cleanArticles.length === 0 ? (
                <EmptyState activeCategoryName={activeCategoryName} />
              ) : (
                cleanArticles.map((article) => <NewsRow key={article.id} article={article} />)
              )}
            </div>
          </div>
        </main>
      </div>

      <SiteFooter />
      <MobileNav categories={categories} activeCategorySlug={activeCategorySlug} />
    </div>
  );
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-outline-variant bg-surface-container-lowest px-margin-mobile md:px-margin-desktop">
      <Link href="/" className="font-serif text-[32px] font-bold uppercase leading-none tracking-tighter md:text-[40px]">
        Intel Desk
      </Link>
    </header>
  );
}

function DesktopSidebar({
  categories,
  activeCategorySlug,
  recordCount,
}: {
  categories: CategorySummary[];
  activeCategorySlug?: string;
  recordCount: number;
}) {
  return (
    <aside className="sidebar-rule hidden h-full w-72 shrink-0 flex-col bg-surface-container-lowest px-8 py-8 md:flex">
      <div>
        <h2 className="font-serif text-xl font-bold leading-tight">Intelligence Stream</h2>
        <p className="mt-1 font-sans text-xs font-medium text-on-surface-variant">{recordCount} records</p>
      </div>

      <div className="flex min-h-0 flex-1 items-center">
        <nav className="w-full space-y-1" aria-label="Categories">
          <SidebarLink href="/" label="All Intel" active={!activeCategorySlug} />
          {categories.map((category) => (
            <SidebarLink
              key={category.id}
              href={`/category/${category.slug}`}
              label={category.name}
              active={activeCategorySlug === category.slug}
            />
          ))}
        </nav>
      </div>

      <div className="border-t border-outline-variant pt-6">
        <p className="font-sans text-[10px] uppercase tracking-widest text-outline">Terminal Version 4.0.2</p>
        <p className="mt-2 font-serif text-xs italic">Intel Desk Global Intelligence Report</p>
      </div>
    </aside>
  );
}

function SidebarLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={active ? "nav-link nav-link--active" : "nav-link"}
    >
      {label}
    </Link>
  );
}

function FeedHeader({
  title,
  description,
  recordCount,
  statusMessage,
  searchQuery,
}: {
  title: string;
  description: string;
  recordCount: number;
  statusMessage?: string;
  searchQuery?: string;
}) {
  return (
    <div className="mb-8 border-b-4 border-black pb-2">
      <h1 className="font-serif text-[32px] font-black uppercase leading-tight tracking-tight md:text-[40px]">
        {title}
      </h1>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-lg font-serif text-base italic text-on-surface-variant">{description}</p>
        <span className="shrink-0 self-start border-2 border-black px-3 py-1 font-sans text-sm font-bold uppercase tracking-wide sm:self-auto">
          {recordCount} Records
        </span>
      </div>
      {searchQuery ? (
        <p className="mt-3 font-sans text-xs font-semibold uppercase tracking-wide text-secondary">
          Query: {searchQuery}
        </p>
      ) : null}
      {statusMessage ? (
        <p className="mt-3 font-sans text-xs font-medium text-on-surface-variant">{statusMessage}</p>
      ) : null}
    </div>
  );
}

function NewsRow({ article }: { article: CleanArticle }) {
  const slug = slugify(article.category ?? "AI");

  return (
    <article className="group grid grid-cols-1 gap-3 border-b border-outline-variant py-6 transition-colors hover:bg-surface md:grid-cols-12 md:gap-gutter">
      <div className="md:col-span-2">
        <span className="inline-block border border-black px-2 py-1 font-sans text-xs font-bold uppercase">
          {labelForSlug(slug)}
        </span>
        <p className="mt-3 font-sans text-[11px] text-on-surface-variant">
          {formatTime(article.published_at ?? article.created_at)} UTC
        </p>
      </div>
      <div className="md:col-span-10">
        <a href={article.url} target="_blank" rel="noreferrer" className="block">
          <h2 className="font-serif text-[22px] font-semibold leading-tight decoration-1 underline-offset-4 group-hover:underline md:text-[28px]">
            {article.title}
          </h2>
          <ArticleSummaryBlock article={article} />
          <div className="mt-3 flex flex-col gap-1 font-sans text-xs font-medium text-secondary sm:flex-row sm:items-center sm:gap-3">
            <span>Source: {article.source}</span>
            <span aria-hidden="true" className="hidden sm:inline">/</span>
            <span>{"Read Original \u2192"}</span>
          </div>
        </a>
      </div>
    </article>
  );
}

function ArticleSummaryBlock({ article }: { article: CleanArticle }) {
  if (article.summary_status === "pending") {
    return <p className="mt-3 font-serif text-base italic text-on-surface-variant">Generating AI summary...</p>;
  }

  if (article.summary_status === "failed" || !article.summary) {
    return null;
  }

  const structuredSummary = parseStructuredSummary(article.summary);

  if (structuredSummary) {
    return (
      <div className="mt-3 space-y-1 font-serif text-base text-on-surface-variant">
        <p className="font-semibold text-on-surface">{structuredSummary.title}</p>
        <p>{structuredSummary.summary}</p>
      </div>
    );
  }

  const bullets = parseBulletSummary(article.summary);

  if (bullets.length === 0) {
    return null;
  }

  return (
    <ul className="mt-3 list-disc space-y-1 pl-5 font-serif text-base text-on-surface-variant">
      {bullets.map((bullet) => (
        <li key={bullet}>{bullet}</li>
      ))}
    </ul>
  );
}

function parseStructuredSummary(summary: string): { title: string; summary: string } | null {
  const lines = summary
    .split(/\r?\n/)
    .map((line) => sanitizeDisplayText(line))
    .filter(Boolean);
  const titleLine = lines.find((line) => /^title:/i.test(line));
  const summaryIndex = lines.findIndex((line) => /^summary:/i.test(line));

  if (!titleLine || summaryIndex === -1) {
    return null;
  }

  const title = titleLine.replace(/^title:\s*/i, "").trim();
  const summaryText = lines
    .slice(summaryIndex)
    .map((line, index) => (index === 0 ? line.replace(/^summary:\s*/i, "") : line))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!title || !summaryText) {
    return null;
  }

  return { title, summary: summaryText };
}

function parseBulletSummary(summary: string): string[] {
  return summary
    .split(/\r?\n/)
    .map((line) => sanitizeDisplayText(line).replace(/^[-*\u2022]\s*/, ""))
    .filter(Boolean)
    .slice(0, 3);
}

function HardwarePriceTracker() {
  return (
    <section className="mb-8 overflow-x-auto border border-outline-variant">
      <div className="border-b border-outline-variant bg-surface-container px-4 py-3">
        <h2 className="font-sans text-sm font-bold uppercase tracking-wide">Hardware Price Tracker</h2>
      </div>
      <div className="min-w-[680px]">
        <div className="grid grid-cols-[140px_1fr_1fr] font-sans text-xs font-bold uppercase text-on-surface-variant">
          <div className="border-r border-b border-outline-variant px-3 py-2">Component</div>
          <div className="border-r border-b border-outline-variant px-3 py-2">Segment</div>
          <div className="border-b border-outline-variant px-3 py-2">Tracking Query</div>
        </div>
        {hardwarePriceTracker.map((item) => (
          <div key={item.component} className="grid grid-cols-[140px_1fr_1fr] font-sans text-xs leading-4">
            <div className="border-t border-r border-outline-variant px-3 py-2 font-bold">{item.component}</div>
            <div className="border-t border-r border-outline-variant px-3 py-2 text-on-surface-variant">{item.segment}</div>
            <div className="border-t border-outline-variant px-3 py-2 text-on-surface-variant">{item.trackingQuery}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function EmptyState({ activeCategoryName }: { activeCategoryName?: string }) {
  return (
    <div className="border border-outline-variant bg-surface-container-lowest px-5 py-12 text-center">
      <p className="font-serif text-lg">
        No records found{activeCategoryName ? ` for ${activeCategoryName}` : ""}.
      </p>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-auto flex w-full flex-col gap-4 border-t border-outline-variant bg-surface-container-lowest px-margin-mobile py-8 sm:flex-row sm:items-center sm:justify-between md:hidden">
      <div className="flex flex-wrap items-center gap-4 sm:gap-6">
        <span className="font-sans text-xs text-on-surface-variant">&copy; {new Date().getFullYear()} Intel Desk</span>
        <span className="font-sans text-xs text-outline">v. Terminal Editorial</span>
      </div>
    </footer>
  );
}

function MobileNav({
  categories,
  activeCategorySlug,
}: {
  categories: CategorySummary[];
  activeCategorySlug?: string;
}) {
  const mobileItems = [
    { href: "/", slug: "all", icon: "dynamic_feed", label: "Intel" },
    ...categories.map((category) => ({
      href: `/category/${category.slug}`,
      slug: category.slug,
      icon: categoryIcons[category.slug] ?? "article",
      label: shortLabel(category.slug, category.name),
    })),
  ];

  return (
    <nav
      aria-label="Mobile categories"
      className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-stretch overflow-x-auto border-t border-outline-variant bg-surface-container-lowest md:hidden"
    >
      {mobileItems.map((item) => {
        const active = item.slug === "all" ? !activeCategorySlug : activeCategorySlug === item.slug;

        return (
          <Link
            key={item.slug}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-[4.5rem] flex-1 flex-col items-center justify-center gap-1 px-2 ${
              active ? "mobile-nav-link--active" : "text-secondary"
            }`}
          >
            <span className={`material-symbols-outlined text-[22px] ${active ? "filled" : ""}`}>{item.icon}</span>
            <span className="truncate font-sans text-[10px] font-bold uppercase">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function shortLabel(slug: string, name: string): string {
  const labels: Record<string, string> = {
    ai: "AI",
    "free-ai-tools": "AI Tools",
    "hardware-prices": "Hardware",
    "nepal-tech": "Nepal",
    smartphones: "Mobile",
  };

  return labels[slug] ?? name.split(" ")[0] ?? name;
}

function cleanArticle(article: ArticleSummary): CleanArticle {
  return {
    ...article,
    title: sanitizeDisplayText(article.title),
    source: sanitizeDisplayText(article.source),
    description: article.description ? sanitizeDisplayText(article.description) : null,
    category: article.category ? sanitizeDisplayText(article.category) : null,
    summary: article.summary,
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
    "nepal-tech": "Nepal Tech",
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
