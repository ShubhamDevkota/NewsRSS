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
            maxOutputTokens: 360,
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

    return normalizeArticleSummary(text, article.title);
  } finally {
    clearTimeout(timeout);
  }
}

function buildSummaryPrompt(article: SummarizeArticleInput): string {
  const content = article.fullContent.slice(0, maxSummarySourceCharacters);

  return [
    "Summarize this news article for a technology news website.",
    "Return exactly two sections in this format:",
    "Title: <a clear, factual title in one line>",
    "Summary: <one brief paragraph of 3-4 sentences, about 90-130 words>",
    "Use a neutral, factual tone with no opinions.",
    "Mention important companies, products, and services when relevant.",
    "Include the main news, why it matters, and any concrete numbers, dates, or locations if available.",
    "Return ONLY the Title and Summary sections.",
    "",
    `Title: ${article.title}`,
    `Source: ${article.source}`,
    "Article:",
    content,
  ].join("\n");
}

function normalizeArticleSummary(summary: string, fallbackTitle: string): string {
  const text = summary
    .replace(/```(?:text)?/gi, "")
    .replace(/```/g, "")
    .trim();
  const titleMatch = text.match(/^title:\s*(.+)$/im);
  const summaryMatch = text.match(/^summary:\s*([\s\S]+)$/im);
  const title = cleanGeneratedText(titleMatch?.[1] ?? fallbackTitle);
  const summaryText = summaryMatch?.[1]
    ? cleanGeneratedText(summaryMatch[1])
    : cleanGeneratedText(
        text
          .split(/\r?\n/)
          .filter((line) => !/^title:/i.test(line.trim()))
          .join(" "),
      );

  if (!title || !summaryText) {
    throw new Error("Gemini summary did not contain a title and summary");
  }

  return [`Title: ${title}`, `Summary: ${summaryText}`].join("\n");
}

function cleanGeneratedText(value: string): string {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-*\u2022#]+\s*/, "").trim())
    .join(" ")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
