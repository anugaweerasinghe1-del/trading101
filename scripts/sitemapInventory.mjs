export function summarizeSitemapEntries(entries) {
  const entryCounts = {};
  const uniqueBySource = new Map();
  const sourcesByUrl = new Map();

  for (const entry of entries) {
    const source = String(entry?.source ?? "");
    const url = String(entry?.url ?? "");
    if (!source || !url) throw new TypeError("Each sitemap entry needs a source and normalized URL.");

    entryCounts[source] = (entryCounts[source] ?? 0) + 1;
    if (!uniqueBySource.has(source)) uniqueBySource.set(source, new Set());
    uniqueBySource.get(source).add(url);
    if (!sourcesByUrl.has(url)) sourcesByUrl.set(url, new Set());
    sourcesByUrl.get(url).add(source);
  }

  const sources = [...uniqueBySource.keys()].sort();
  const uniqueCounts = Object.fromEntries(sources.map(source => [source, uniqueBySource.get(source).size]));
  const duplicateEntryCounts = Object.fromEntries(sources.map(source => [source, entryCounts[source] - uniqueCounts[source]]));
  return {
    entryCounts: Object.fromEntries(sources.map(source => [source, entryCounts[source]])),
    uniqueCounts,
    duplicateEntryCounts,
    uniquePublisherUrlCount: sourcesByUrl.size,
    overlapUrlCount: [...sourcesByUrl.values()].filter(sourceSet => sourceSet.size > 1).length,
  };
}
