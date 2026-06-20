import type { RssFeedCategory } from "./feeds";

const categoryKeywords: Record<RssFeedCategory, string[]> = {
  AI: [
    "openai",
    "chatgpt",
    "gpt",
    "claude",
    "anthropic",
    "gemini",
    "deepmind",
    "deepseek",
    "llm",
    "large language model",
    "ai model",
    "ai agent",
    "artificial intelligence",
  ],
  "Free AI Tools": [
    "free ai",
    "free ai tool",
    "free ai tools",
    "free chatbot",
    "free ai app",
    "free ai assistant",
    "free image generator",
    "free video generator",
    "open source ai",
  ],
  "Hardware Prices": [
    "rtx 3050",
    "rtx 3060",
    "rtx 3070",
    "gpu price",
    "graphics card price",
    "laptop price",
    "pc price",
    "ssd price",
    "nvme price",
    "deal",
    "discount",
    "price drop",
    "price increase",
    "fluctuation",
  ],
  "Nepal Tech": [
    "nepal telecom",
    "nta",
    "nepal telecommunications authority",
    "ncell",
    "khalti",
    "esewa",
    "nepal technology",
    "nepal startup",
    "kathmandu",
  ],
  Smartphones: [
    "iphone",
    "ios",
    "samsung",
    "galaxy",
    "android",
    "pixel",
    "nothing phone",
    "oppo",
    "oneplus",
    "xiaomi",
    "smartphone",
    "phone launch",
    "mobile phone",
  ],
};

export function categorizeArticle(input: {
  title: string;
  description?: string | null;
  sourceName: string;
  defaultCategory: RssFeedCategory;
}): RssFeedCategory {
  const haystack = [input.title, input.description, input.sourceName]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const categoryScores = Object.entries(categoryKeywords).map(([category, keywords]) => ({
    category: category as RssFeedCategory,
    score: keywords.reduce((count, keyword) => {
      return haystack.includes(keyword.toLowerCase()) ? count + 1 : count;
    }, 0),
  }));

  const bestMatch = categoryScores.sort((left, right) => right.score - left.score)[0];

  return bestMatch?.score ? bestMatch.category : input.defaultCategory;
}

export function slugifyCategory(category: string): string {
  return category
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
