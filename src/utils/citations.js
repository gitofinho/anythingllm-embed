export const URL_PREFIXES = [
  "link://",
  "youtube://",
  "github://",
  "gitlab://",
  "confluence://",
  "drupalwiki://",
  "obsidian://",
  "paperless-ngx://",
  "gmail-thread://",
  "gmail-attachment://",
  "google-calendar://",
  "outlook-thread://",
  "outlook-attachment://",
];

export function parseSource(source) {
  const safe = source || {};
  const title = safe.title || "";
  const chunkSource = safe.chunkSource || "";
  const docId = safe.docId || null;

  const prefix = URL_PREFIXES.find((p) => chunkSource.startsWith(p));
  if (prefix) {
    let url;
    try {
      url = new URL(chunkSource.slice(prefix.length));
    } catch {
      return { href: null, label: title || "Source" };
    }
    const label =
      prefix === "link://"
        ? `${url.host}${url.pathname}`.replace(/\/$/, "")
        : title || url.host;
    return { href: url.toString(), label };
  }

  if (docId) {
    return { href: null, docId, label: title || "Document" };
  }

  return { href: null, label: title || chunkSource || "Source" };
}

export function dedupeChips(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return [];
  const seen = new Set();
  const out = [];
  for (const s of sources) {
    const parsed = parseSource(s);
    const key = parsed.href || (parsed.docId ? `doc:${parsed.docId}` : null);
    if (!key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(parsed);
  }
  return out;
}

export function buildEmbedDocHref({ baseApiUrl, embedId, docId }) {
  if (!baseApiUrl || !embedId || !docId) return null;
  return `${baseApiUrl.replace(/\/$/, "")}/${embedId}/document/${encodeURIComponent(docId)}`;
}
