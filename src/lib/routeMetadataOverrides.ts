/** Exact metadata for the three approved SEO/GEO routes; other routes retain their fallbacks. */
export interface RouteMetadataOverride { title: string; description: string }
const overrides: Readonly<Partial<Record<string, RouteMetadataOverride>>> = {
  "/wiki/rsi-divergence": {
    title: "RSI Divergence: Bullish and Bearish Examples | TradeHQ",
    description: "Learn to spot bullish and bearish RSI divergence with a worked example, and see why it does not reliably predict a reversal.",
  },
  "/compare/tesla-vs-nvidia": {
    title: "Tesla vs NVIDIA Stock: Business and Risk | TradeHQ",
    description: "Compare Tesla’s automotive and energy businesses with NVIDIA’s computing business. Use company filings to compare demand risks and margins.",
  },
  "/how-to-trade/nvda": {
    title: "NVIDIA (NVDA) Stock: Virtual Trading Guide | TradeHQ",
    description: "Practise reading NVDA quote and chart labels, calculating a virtual position and spotting overlap with an ETF. No real-money trades.",
  },
};
export function getRouteMetadataOverride(path: string): RouteMetadataOverride | undefined {
  return overrides[path];
}
