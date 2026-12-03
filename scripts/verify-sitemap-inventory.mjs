import assert from "node:assert/strict";
import { summarizeSitemapEntries } from "./sitemapInventory.mjs";

const result = summarizeSitemapEntries([
  { source: "main", url: "https://www.thetradehq.com/" },
  { source: "main", url: "https://www.thetradehq.com/markets" },
  { source: "main", url: "https://www.thetradehq.com/markets" },
  { source: "course", url: "https://www.thetradehq.com/courses/bitcoin" },
  { source: "course", url: "https://www.thetradehq.com/markets" },
]);

assert.deepEqual(result, {
  entryCounts: { course: 2, main: 3 },
  uniqueCounts: { course: 2, main: 2 },
  duplicateEntryCounts: { course: 0, main: 1 },
  uniquePublisherUrlCount: 3,
  overlapUrlCount: 1,
});

assert.deepEqual(summarizeSitemapEntries([]), {
  entryCounts: {},
  uniqueCounts: {},
  duplicateEntryCounts: {},
  uniquePublisherUrlCount: 0,
  overlapUrlCount: 0,
});

assert.throws(() => summarizeSitemapEntries([{ source: "main" }]), /normalized URL/);
console.log("PASS sitemap inventory counts: source entries, per-sitemap deduplication, union and cross-sitemap overlap.");
