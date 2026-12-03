import type { Asset } from "./types";
import { BITCOIN_SIMULATOR_SEO } from "./bitcoinSimulatorSeo";

/** Keep the published initial-HTML identity when React takes over the page.
 * Candidate copy in assetContent is retained for a separately measured experiment.
 * Route overrides are applied by both callers after this shared fallback.
 */
export function getAssetSimulatorSeo(asset: Pick<Asset, "id" | "name" | "symbol">) {
  if (asset.id === "btc") return BITCOIN_SIMULATOR_SEO;
  const fullDescription = `Practise ${asset.name} (${asset.symbol}) with $100,000 virtual cash. Simulated charts, portfolio tracking, no signup. Educational only.`;
  // Match the existing initial-HTML sentence boundary for long catalogue names.
  const cut = fullDescription.slice(0, 158);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  const description = fullDescription.length <= 158 ? fullDescription
    : end >= 0 ? cut.slice(0, end + 1).trim()
    : fullDescription.match(/^(.+?[.!?])(?:\s|$)/)?.[1] ?? fullDescription;
  return {
    title: `Paper Trade ${asset.name} (${asset.symbol}) Free — $100,000 Simulator | TradeHQ`,
    description,
  };
}
