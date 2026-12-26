/** Build a logo-only candidate from the reviewed live Market Explained Worker.
 * This command writes a local file only; it never uploads or changes a route.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const ORIGINAL_SHA256 = "53819a7e065bc554eaf06f4d3f0e6cb83750ea0072ab86ed22050c2e96039f52";
export const SEASONAL_MARK = '<img src="https://www.thetradehq.com/christmas-media/logo.webp" alt="TradeHQ" width="24" height="24">';
export const ORIGINAL_MARK = "<svg width=\"24\" height=\"24\" viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\" aria-label=\"TradeHQ\" role=\"img\"><defs><linearGradient id=\"market-mobile-retired-plate\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#1C1C22\"></stop><stop offset=\"100%\" stop-color=\"#0A0A0F\"></stop></linearGradient><linearGradient id=\"market-mobile-retired-wedge\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#E8ECF1\"></stop><stop offset=\"100%\" stop-color=\"#00E396\"></stop></linearGradient><linearGradient id=\"market-mobile-retired-rim\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.08\"></stop><stop offset=\"55%\" stop-color=\"#FFFFFF\" stop-opacity=\"0\"></stop></linearGradient></defs><rect x=\"2\" y=\"2\" width=\"60\" height=\"60\" rx=\"14\" fill=\"url(#market-mobile-retired-plate)\"></rect><rect x=\"2\" y=\"2\" width=\"60\" height=\"60\" rx=\"14\" fill=\"url(#market-mobile-retired-rim)\"></rect><path d=\"M14 46 L28 22 L36 34 L50 18\" fill=\"none\" stroke=\"url(#market-mobile-retired-wedge)\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"50\" cy=\"18\" r=\"3.5\" fill=\"#00E396\"></circle></svg>";

const encoded = value => JSON.stringify(value).slice(1, -1);

export function retireMarketNavLogo(source) {
  if (createHash("sha256").update(source).digest("hex") !== ORIGINAL_SHA256) {
    throw new Error("Live Worker source changed; review it before preparing another candidate.");
  }
  const before = encoded(SEASONAL_MARK);
  if (source.split(before).length !== 2) {
    throw new Error("Expected exactly one seasonal mobile mark.");
  }
  return source.replace(before, encoded(ORIGINAL_MARK));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output || resolve(input) === resolve(output)) {
    throw new Error("Usage: node scripts/retire-market-nav-logo.mjs ORIGINAL.mjs CANDIDATE.mjs");
  }
  writeFileSync(output, retireMarketNavLogo(readFileSync(input, "utf8")), { flag: "wx" });
  console.log("Prepared the local logo-only candidate; no deployment performed.");
}
