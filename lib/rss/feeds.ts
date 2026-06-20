export type RssFeedCategory = "AI" | "Free AI Tools" | "Hardware Prices" | "Nepal Tech" | "Smartphones";

export type RssFeed = {
  name: string;
  url: string;
  baseUrl: string;
  defaultCategory: RssFeedCategory;
  requiredTerms?: string[];
};

type QueryFeedDefinition = {
  name: string;
  query: string;
  defaultCategory: RssFeedCategory;
  requiredTerms?: string[];
};

const googleNewsBaseUrl = "https://news.google.com";

const queryFeeds: QueryFeedDefinition[] = [
  q("AI Breaking Updates", "AI OR artificial intelligence latest news when:1d", "AI", ["ai", "artificial intelligence"]),
  q("ChatGPT Updates", "ChatGPT OR OpenAI latest update when:1d", "AI", ["chatgpt", "openai"]),
  q("OpenAI Model News", "OpenAI GPT model release update when:1d", "AI", ["openai", "gpt"]),
  q("Claude Updates", "Claude OR Anthropic AI update when:1d", "AI", ["claude", "anthropic"]),
  q("Gemini Updates", "Gemini OR Google AI OR DeepMind update when:1d", "AI", ["gemini", "deepmind", "google ai"]),
  q("DeepSeek Updates", "DeepSeek AI model update when:1d", "AI", ["deepseek"]),
  q("AI Agents", "AI agent autonomous agent latest when:1d", "AI", ["ai", "agent"]),
  q("LLM Releases", "LLM OR large language model release update when:1d", "AI", ["llm", "language model"]),
  q("AI Coding", "AI coding assistant developer tool update when:1d", "AI", ["ai", "coding"]),
  q("AI Research", "AI research breakthrough model benchmark when:1d", "AI", ["ai", "research"]),
  q("AI Healthcare", "AI healthcare medical diagnosis doctors latest when:1d", "AI", ["ai", "healthcare", "medical"]),
  q("AI Regulation", "AI regulation safety policy latest when:1d", "AI", ["ai", "regulation", "safety"]),
  q("AI Startups", "AI startup funding product launch when:1d", "AI", ["ai", "startup"]),
  q("AI Enterprise", "enterprise AI cloud AI platform update when:1d", "AI", ["ai", "enterprise"]),
  q("AI Video", "AI video model generator update when:1d", "AI", ["ai", "video"]),
  q("AI Image", "AI image generator model update when:1d", "AI", ["ai", "image"]),

  q("Free AI Tools", '"free AI tools" OR "free AI tool" when:1d', "Free AI Tools", ["free", "ai"]),
  q("Free AI Apps", '"free AI app" OR "free AI apps" when:1d', "Free AI Tools", ["free", "ai"]),
  q("Free ChatGPT Alternatives", '"free ChatGPT alternative" OR "free AI chatbot" when:1d', "Free AI Tools", ["free", "chatgpt", "chatbot"]),
  q("Free AI Image Tools", '"free AI image generator" OR "free image AI" when:1d', "Free AI Tools", ["free", "image", "ai"]),
  q("Free AI Video Tools", '"free AI video generator" OR "free AI video tool" when:1d', "Free AI Tools", ["free", "video", "ai"]),
  q("Free AI Writing Tools", '"free AI writing tool" OR "free AI writer" when:1d', "Free AI Tools", ["free", "writing", "ai"]),
  q("Free AI Coding Tools", '"free AI coding tool" OR "free coding assistant" when:1d', "Free AI Tools", ["free", "coding", "ai"]),
  q("Open Source AI Tools", '"open source AI tool" OR "open-source AI" when:1d', "Free AI Tools", ["open source", "ai"]),
  q("Free AI Productivity", '"free AI productivity" OR "free AI assistant" when:1d', "Free AI Tools", ["free", "assistant", "ai"]),
  q("Free AI Browser Tools", '"free AI browser" OR "free AI extension" when:1d', "Free AI Tools", ["free", "ai", "browser"]),

  q("Hardware Price News", "hardware price GPU SSD laptop price when:1d", "Hardware Prices", ["price", "gpu", "ssd", "laptop"]),
  q("RTX 3050 Prices", '"RTX 3050" laptop price OR deal when:1d', "Hardware Prices", ["rtx", "3050"]),
  q("RTX 3060 Prices", '"RTX 3060" laptop price OR deal when:1d', "Hardware Prices", ["rtx", "3060"]),
  q("RTX 3070 Prices", '"RTX 3070" laptop price OR deal when:1d', "Hardware Prices", ["rtx", "3070"]),
  q("RTX 4060 Prices", '"RTX 4060" laptop price OR deal when:1d', "Hardware Prices", ["rtx", "4060"]),
  q("RTX 4070 Prices", '"RTX 4070" laptop price OR deal when:1d', "Hardware Prices", ["rtx", "4070"]),
  q("GPU Price Drops", "GPU price drop graphics card deal when:1d", "Hardware Prices", ["gpu", "price"]),
  q("Graphics Card Prices", "graphics card price discount deal when:1d", "Hardware Prices", ["graphics", "price"]),
  q("Laptop Deals", "gaming laptop price deal discount when:1d", "Hardware Prices", ["laptop", "price", "deal"]),
  q("PC Component Prices", "PC component price RAM SSD GPU when:1d", "Hardware Prices", ["price", "pc", "gpu", "ssd", "ram"]),
  q("SSD Prices", "SSD price NVMe deal price drop when:1d", "Hardware Prices", ["ssd", "price"]),
  q("RAM Prices", "RAM price DDR5 DDR4 price increase drop when:1d", "Hardware Prices", ["ram", "price"]),
  q("NVIDIA Price News", "NVIDIA GPU price RTX laptop deal when:1d", "Hardware Prices", ["nvidia", "rtx", "price"]),
  q("AMD Price News", "AMD Radeon GPU price laptop deal when:1d", "Hardware Prices", ["amd", "radeon", "price"]),

  q("Nepal Tech", "Nepal technology digital telecom when:1d", "Nepal Tech", ["nepal"]),
  q("Nepal Telecom", "Nepal Telecom technology internet update when:1d", "Nepal Tech", ["nepal", "telecom"]),
  q("NTA Nepal", "Nepal Telecommunications Authority NTA update when:1d", "Nepal Tech", ["nepal", "nta"]),
  q("Ncell Nepal", "Ncell Nepal telecom internet update when:1d", "Nepal Tech", ["ncell", "nepal"]),
  q("Nepal Digital Payments", "Nepal digital payment eSewa Khalti fintech when:1d", "Nepal Tech", ["nepal", "esewa", "khalti", "fintech"]),
  q("Nepal Startups", "Nepal startup technology digital when:1d", "Nepal Tech", ["nepal", "startup"]),
  q("Nepal Internet", "Nepal internet broadband technology when:1d", "Nepal Tech", ["nepal", "internet"]),
  q("Nepal Cyber", "Nepal cybersecurity technology digital when:1d", "Nepal Tech", ["nepal", "cyber"]),
  q("Kathmandu Tech", "Kathmandu technology Nepal digital when:1d", "Nepal Tech", ["kathmandu", "nepal"]),
  q("Nepal Government Tech", "Nepal government digital technology service when:1d", "Nepal Tech", ["nepal", "digital"]),

  q("Smartphone Updates", "smartphone update launch latest when:1d", "Smartphones", ["smartphone", "phone"]),
  q("iPhone Updates", "iPhone iOS update Apple latest when:1d", "Smartphones", ["iphone", "ios", "apple"]),
  q("iOS Updates", "iOS 27 OR iOS update iPhone when:1d", "Smartphones", ["ios", "iphone"]),
  q("Android Updates", "Android update smartphone latest when:1d", "Smartphones", ["android", "smartphone"]),
  q("Samsung Updates", "Samsung Galaxy phone launch update when:1d", "Smartphones", ["samsung", "galaxy"]),
  q("Pixel Updates", "Google Pixel phone update launch when:1d", "Smartphones", ["pixel", "phone"]),
  q("Nothing Phone", "Nothing Phone update launch when:1d", "Smartphones", ["nothing", "phone"]),
  q("Oppo Phones", "Oppo phone launch update when:1d", "Smartphones", ["oppo", "phone"]),
  q("OnePlus Phones", "OnePlus phone launch update when:1d", "Smartphones", ["oneplus", "phone"]),
  q("Xiaomi Phones", "Xiaomi phone launch update when:1d", "Smartphones", ["xiaomi", "phone"]),
  q("Foldable Phones", "foldable phone launch update when:1d", "Smartphones", ["foldable", "phone"]),
  q("Phone Leaks", "smartphone leak launch specs when:1d", "Smartphones", ["smartphone", "phone", "leak"]),
  q("AI Cloud Infrastructure", "AI cloud infrastructure Nvidia Microsoft Google when:1d", "AI", ["ai", "cloud", "nvidia"]),
  q("AI Security", "AI security privacy risk model update when:1d", "AI", ["ai", "security"]),
  q("AI Education", "AI education learning tool update when:1d", "AI", ["ai", "education"]),
  q("AI Business", "AI business company product update when:1d", "AI", ["ai", "business"]),
  q("Free AI Students", '"free AI tools for students" OR "free AI for students" when:1d', "Free AI Tools", ["free", "ai", "students"]),
  q("Free AI Presentation Tools", '"free AI presentation" OR "free AI slides" when:1d', "Free AI Tools", ["free", "ai", "presentation"]),
  q("Free AI Search Tools", '"free AI search" OR "free AI research tool" when:1d', "Free AI Tools", ["free", "ai", "search"]),
  q("Laptop Price Drops", "laptop price drop discount deal when:1d", "Hardware Prices", ["laptop", "price"]),
  q("Gaming Laptop Prices", "gaming laptop RTX price discount deal when:1d", "Hardware Prices", ["gaming", "laptop", "price"]),
  q("Phone Price Updates", "smartphone price launch discount update when:1d", "Smartphones", ["smartphone", "price", "phone"]),
  q("Apple Phone News", "Apple iPhone phone update launch when:1d", "Smartphones", ["apple", "iphone"]),
  q("Android Flagship News", "Android flagship phone launch specs when:1d", "Smartphones", ["android", "phone"]),
  q("Nepal AI Tech", "Nepal AI technology startup digital when:1d", "Nepal Tech", ["nepal", "ai"]),
  q("Nepal Smartphone Tech", "Nepal smartphone telecom digital technology when:1d", "Nepal Tech", ["nepal", "smartphone", "telecom"]),
];

export const rssFeeds: RssFeed[] = queryFeeds.map(toGoogleNewsFeed);

export function buildSearchFeeds(query: string): RssFeed[] {
  const normalizedQuery = query.trim().replace(/\s+/g, " ");

  if (!normalizedQuery) {
    return [];
  }

  const category = inferCategoryFromQuery(normalizedQuery);

  return [
    toGoogleNewsFeed({
      name: `Search: ${normalizedQuery}`,
      query: `${normalizedQuery} ${categorySearchContext(category)} when:1d`,
      defaultCategory: category,
      requiredTerms: searchTerms(normalizedQuery),
    }),
  ];
}

function q(
  name: string,
  query: string,
  defaultCategory: RssFeedCategory,
  requiredTerms?: string[],
): QueryFeedDefinition {
  return { name, query, defaultCategory, requiredTerms };
}

function feed(
  name: string,
  url: string,
  baseUrl: string,
  defaultCategory: RssFeedCategory,
  requiredTerms?: string[],
): RssFeed {
  return { name, url, baseUrl, defaultCategory, requiredTerms };
}

function toGoogleNewsFeed(definition: QueryFeedDefinition): RssFeed {
  const url = `${googleNewsBaseUrl}/rss/search?q=${encodeURIComponent(definition.query)}&hl=en-US&gl=US&ceid=US:en`;

  return feed(`Google News: ${definition.name}`, url, url, definition.defaultCategory, definition.requiredTerms);
}

function inferCategoryFromQuery(query: string): RssFeedCategory {
  const value = query.toLowerCase();

  if (/free.*ai|ai.*free|tool|tools|chatbot|assistant/.test(value)) {
    return "Free AI Tools";
  }

  if (/rtx|gpu|graphics card|ssd|laptop price|pc price|price/.test(value)) {
    return "Hardware Prices";
  }

  if (/nepal|nta|ncell|telecom|khalti|esewa|kathmandu/.test(value)) {
    return "Nepal Tech";
  }

  if (/iphone|ios|android|smartphone|phone|samsung|oppo|nothing|oneplus|xiaomi|pixel/.test(value)) {
    return "Smartphones";
  }

  return "AI";
}

function categorySearchContext(category: RssFeedCategory): string {
  switch (category) {
    case "Free AI Tools":
      return '"free AI tools" OR "free AI app"';
    case "Hardware Prices":
      return 'price OR deal OR discount OR fluctuation';
    case "Nepal Tech":
      return 'Nepal technology OR telecom OR digital';
    case "Smartphones":
      return 'smartphone OR iPhone OR Android update';
    case "AI":
    default:
      return 'AI OR ChatGPT OR Claude OR Gemini OR DeepSeek';
  }
}

function searchTerms(query: string): string[] {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .map((term) => term.trim())
        .filter((term) => term.length >= 2 || /^\d+$/.test(term)),
    ),
  ).slice(0, 5);
}
