export const geminiSummaryModel = "gemini-3.6-flash";

const geminiApiBaseUrl = "https://generativelanguage.googleapis.com/v1beta";
const summaryTimeoutMs = 20_000;
const maxSummarySourceCharacters = 12_000;

type GeminiGenerateContentResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
};

export type SummarizeArticleInput = {
  title: string;
  source: string;
  fullContent: string;
};

export async function summarizeArticleWithGemini(article: SummarizeArticleInput): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), summaryTimeoutMs);

  try {
    const response = await fetch(
      `${geminiApiBaseUrl}/models/${geminiSummaryModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: buildSummaryPrompt(article) }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 220,
          },
        }),
        signal: controller.signal,
      },
    );
    const payload = (await response.json().catch(() => null)) as GeminiGenerateContentResponse | null;

    if (!response.ok) {
      throw new Error(payload?.error?.message ?? `Gemini API request failed with ${response.status}`);
    }

    const text = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("\n")
      .trim();

    if (!text) {
      throw new Error("Gemini API returned an empty summary");
    }

    return normalizeBulletSummary(text);
  } finally {
    clearTimeout(timeout);
  }
}

function buildSummaryPrompt(article: SummarizeArticleInput): string {
  const content = article.fullContent.slice(0, maxSummarySourceCharacters);

  return [
    "Summarize this news article for a technology news website.",
    "Return exactly 3 concise bullet points.",
    "Use a neutral, factual tone with no opinions.",
    "Mention important companies, products, and services when relevant.",
    "Return ONLY the bullet points.",
    "",
    `Title: ${article.title}`,
    `Source: ${article.source}`,
    "Article:",
    content,
  ].join("\n");
}

function normalizeBulletSummary(summary: string): string {
  const bulletLines = summary
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-*\u2022]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((line) => `- ${line}`);

  if (bulletLines.length !== 3) {
    throw new Error("Gemini summary did not contain exactly 3 bullet points");
  }

  return bulletLines.join("\n");
}
