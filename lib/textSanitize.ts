const knownMojibakePairs: Array<[string, string]> = [
  [String.fromCharCode(0x00c3, 0x00a2, 0x00c2, 0x0080, 0x00c2, 0x0099), "\u2019"],
  [String.fromCharCode(0x00c3, 0x00a2, 0x00c2, 0x0080, 0x00c2, 0x0098), "\u2018"],
  [String.fromCharCode(0x00c3, 0x00a2, 0x00c2, 0x0080, 0x00c2, 0x009c), "\u201c"],
  [String.fromCharCode(0x00c3, 0x00a2, 0x00c2, 0x0080, 0x00c2, 0x009d), "\u201d"],
  [String.fromCharCode(0x00c3, 0x00a2, 0x00c2, 0x0080, 0x00c2, 0x0094), "\u2014"],
  [String.fromCharCode(0x00c3, 0x00a2, 0x00c2, 0x0080, 0x00c2, 0x0093), "\u2013"],
  [String.fromCharCode(0x00c3, 0x0083, 0x00c2, 0x00ad), "\u00ed"],
  [String.fromCharCode(0x00e2, 0x0080, 0x0099), "\u2019"],
  [String.fromCharCode(0x00e2, 0x0080, 0x0098), "\u2018"],
  [String.fromCharCode(0x00e2, 0x0080, 0x009c), "\u201c"],
  [String.fromCharCode(0x00e2, 0x0080, 0x009d), "\u201d"],
  [String.fromCharCode(0x00e2, 0x0080, 0x0094), "\u2014"],
  [String.fromCharCode(0x00e2, 0x0080, 0x0093), "\u2013"],
  [String.fromCharCode(0x00e2, 0x0080, 0x00a6), "\u2026"],
  [String.fromCharCode(0x00c3, 0x00ad), "\u00ed"],
  [String.fromCharCode(0x00c3, 0x00a9), "\u00e9"],
  [String.fromCharCode(0x00c3, 0x00a1), "\u00e1"],
  [String.fromCharCode(0x00c3, 0x00b3), "\u00f3"],
  [String.fromCharCode(0x00c3, 0x00ba), "\u00fa"],
  [String.fromCharCode(0x00c3, 0x00b1), "\u00f1"],
];
export function sanitizeDisplayText(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  let text = value;

  for (let index = 0; index < 6; index += 1) {
    const decoded = replaceKnownMojibake(decodeHtmlEntities(text));
    const fixed = replaceKnownMojibake(fixMojibake(decoded));

    if (fixed === text) {
      text = fixed;
      break;
    }

    text = fixed;
  }

  return replaceKnownMojibake(decodeHtmlEntities(text)).replace(/\u00c2/g, "")
    .replace(/<!\[CDATA\[/gi, " ")
    .replace(/\]\]>/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasCorruptedText(value: string | null | undefined): boolean {
  if (!value) {
    return false;
  }

  return /[\u00C2\u00C3\u00C4\u00E2\u0080-\u009F]/.test(value);
}

function replaceKnownMojibake(value: string): string {
  let text = value;

  for (const [bad, good] of knownMojibakePairs) {
    text = text.split(bad).join(good);
  }

  return text
    .split(String.fromCharCode(0x00c2)).join("")
    .replace(/\s+/g, " ")
    .trim();
}

function fixMojibake(value: string): string {
  let text = value;

  for (let index = 0; index < 6; index += 1) {
    if (!/[\u00C2\u00C3\u00C4\u00E2]/.test(text)) {
      break;
    }

    const fixed = Buffer.from(text, "latin1").toString("utf8");

    if (corruptionScore(fixed) > corruptionScore(text)) {
      break;
    }

    text = fixed;
  }

  return text.trim();
}

function corruptionScore(value: string): number {
  const markers = value.match(/[\u00C2\u00C3\u00C4\u00E2\u0080-\u009F]/g)?.length ?? 0;
  const replacement = value.match(/\uFFFD/g)?.length ?? 0;

  return markers + replacement * 2;
}

function decodeHtmlEntities(value: string): string {
  const namedEntities: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: '\"',
    rsquo: "\u2019",
    lsquo: "\u2018",
    rdquo: "\u201d",
    ldquo: "\u201c",
    mdash: "\u2014",
    ndash: "\u2013",
    hellip: "\u2026",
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