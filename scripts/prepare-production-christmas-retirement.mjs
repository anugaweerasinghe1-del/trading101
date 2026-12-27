/** Prepares a presentation-only candidate from the exact observed live bundle.
 * Writes a local file only. It does not deploy, change routes or clear caches.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { LIVE_ASSET, LIVE_SHA256, PRESENTATION_EDITS, applyPresentationEdits } from "./lib/production-christmas-presentation.mjs";
export { LIVE_ASSET, LIVE_SHA256, PRESENTATION_EDITS };

export function retireProductionChristmas(source) {
  if (createHash("sha256").update(source).digest("hex") !== LIVE_SHA256) {
    throw new Error("Production bundle changed; review the new bytes before preparing a candidate.");
  }
  return applyPresentationEdits(source);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output || resolve(input) === resolve(output)) {
    throw new Error("Usage: node scripts/prepare-production-christmas-retirement.mjs ORIGINAL.js CANDIDATE.js");
  }
  writeFileSync(output, retireProductionChristmas(readFileSync(input, "utf8")), { flag: "wx" });
  console.log("Prepared the local presentation-only candidate. No deployment or cache change.");
}
