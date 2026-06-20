import { XMLParser } from "fast-xml-parser";

export type ParsedRssArticle = {
  title: string;
  url: string;
  description: string | null;
  publishedAt: string | null;
  sourceName: string;
  fullContent: string | null;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  cdataPropName: "#cdata",
  trimValues: true,
  stopNodes: ["*.description", "*.summary", "*.content", "*.content:encoded"],
});

export function parseFeedXml(xml: string, fallbackSourceName: string): ParsedRssArticle[] {
  const parsed = parser.parse(xml) as unknown;
  const root = asRecord(parsed);

  if (!root) {
    return [];
  }

  if (asRecord(root.rss)) {
    return parseRss(root.rss, fallbackSourceName);
  }

  if (asRecord(root.feed)) {
    return parseAtom(root.feed, fallbackSourceName);
  }

  return [];
}

function parseRss(rss: unknown, fallbackSourceName: string): ParsedRssArticle[] {
  const channel = asRecord(asRecord(rss)?.channel);
  const channelSourceName = sanitizePlainText(textFrom(channel?.title)) || fallbackSourceName;

  return asArray(channel?.item)
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => ({
      title: sanitizePlainText(textFrom(item.title)),
      url: normalizeArticleUrl(textFrom(item.link) || textFrom(item.guid)),
      description: cleanText(textFrom(item.description) || textFrom(item.summary)),
      publishedAt: parseDate(textFrom(item.pubDate) || textFrom(item.published) || textFrom(item.updated)),
      sourceName: sanitizePlainText(textFrom(item.source)) || channelSourceName,
      fullContent: cleanText(textFrom(item["content:encoded"]) || textFrom(item.content)),
    }))
    .filter(hasRequiredArticleFields);
}

function parseAtom(feed: unknown, fallbackSourceName: string): ParsedRssArticle[] {
  const feedRecord = asRecord(feed);
  const sourceName = sanitizePlainText(textFrom(feedRecord?.title)) || fallbackSourceName;

  return asArray(feedRecord?.entry)
    .map((entry) => asRecord(entry))
    .filter((entry): entry is Record<string, unknown> => Boolean(entry))
    .map((entry) => ({
      title: sanitizePlainText(textFrom(entry.title)),
      url: normalizeArticleUrl(atomLink(entry.link) || textFrom(entry.id)),
      description: cleanText(textFrom(entry.summary) || textFrom(entry.subtitle)),
      publishedAt: parseDate(textFrom(entry.published) || textFrom(entry.updated)),
      sourceName,
      fullContent: cleanText(textFrom(entry.content)),
    }))
    .filter(hasRequiredArticleFields);
}

function hasRequiredArticleFields(article: ParsedRssArticle): boolean {
  return article.title.length > 0 && article.url.length > 0 && !looksCorrupted(article.title);
}

function atomLink(link: unknown): string {
  const links = asArray(link);
  const alternate = links
    .map((value) => asRecord(value))
    .find((value) => value?.["@_rel"] === "alternate" || !value?.["@_rel"]);

  return textFrom(alternate?.["@_href"] ?? alternate) || textFrom(link);
}

function textFrom(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }

  const record = asRecord(value);

  if (!record) {
    return "";
  }

  return textFrom(record["#cdata"] ?? record["#text"] ?? record.href ?? record.url);
}

function cleanText(value: string): string | null {
  const cleaned = sanitizePlainText(value);

  return cleaned && !looksCorrupted(cleaned) ? cleaned : null;
}

function sanitizePlainText(value: string): string {
  let text = value;

  for (let index = 0; index < 3; index += 1) {
    const decoded = decodeHtmlEntities(text);

    if (decoded === text) {
      break;
    }

    text = decoded;
  }

  text = fixMojibake(text)
    .replace(/<!\[CDATA\[/gi, " ")
    .replace(/\]\]>/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  text = decodeHtmlEntities(text).replace(/\s+/g, " ").trim();

  return fixMojibake(text);
}

function decodeHtmlEntities(value: string): string {
  const namedEntities: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: '"',
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
    mdash: "—",
    ndash: "–",
    hellip: "…",
  };

  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity: string) => {
    if (entity.startsWith("#x")) {
      return codePointToString(Number.parseInt(entity.slice(2), 16), match);
    }

    if (entity.startsWith("#")) {
      return codePointToString(Number.parseInt(entity.slice(1), 10), match);
    }

    return namedEntities[entity.toLowerCase()] ?? match;
  });
}

function codePointToString(codePoint: number, fallback: string): string {
  try {
    return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : fallback;
  } catch {
    return fallback;
  }
}

function fixMojibake(value: string): string {
  let best = value;

  for (let index = 0; index < 4; index += 1) {
    if (!/[\u00C2\u00C3\u00C4\u00E2]/.test(best)) {
      break;
    }

    const fixed = Buffer.from(best, "latin1").toString("utf8");

    if (corruptionScore(fixed) > corruptionScore(best)) {
      break;
    }

    best = fixed;
  }

  return best
    .replace(/â/g, "’")
    .replace(/â/g, "‘")
    .replace(/â/g, "“")
    .replace(/â/g, "”")
    .replace(/â/g, "—")
    .replace(/â/g, "–")
    .replace(/â¦/g, "…")
    .replace(/Â\s/g, " ")
    .replace(/Â/g, "")
    .trim();
}

function corruptionScore(value: string): number {
  const markers = value.match(/[\u00C2\u00C3\u00C4\u00E2\u0080-\u009F]|Ãƒ|Â/g)?.length ?? 0;
  const replacement = value.match(/�/g)?.length ?? 0;

  return markers + replacement * 2;
}

function looksCorrupted(value: string): boolean {
  if (!value) {
    return false;
  }

  const markerCount = value.match(/[\u00C2\u00C3\u00C4\u00E2\u0080-\u009F]|Ãƒ|Â�/g)?.length ?? 0;

  return markerCount >= 2 || /Ãƒ|Â�/.test(value);
}

function parseDate(value: string): string | null {
  if (!value) {
    return null;
  }

  const timestamp = Date.parse(value);

  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString();
}

function normalizeArticleUrl(value: string): string {
  if (!value) {
    return "";
  }

  try {
    const url = new URL(value);
    const trackingPrefixes = ["utm_", "fbclid", "gclid", "mc_cid", "mc_eid"];

    for (const key of Array.from(url.searchParams.keys())) {
      if (trackingPrefixes.some((prefix) => key.toLowerCase().startsWith(prefix))) {
        url.searchParams.delete(key);
      }
    }

    url.hash = "";
    return url.toString();
  } catch {
    return value.trim();
  }
}

function asArray(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  return value === undefined || value === null ? [] : [value];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}
