/** Background references, scoped to the concepts named in their labels. */
const orders = { href: "https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders", label: "SEC Investor.gov — order types and price/execution trade-offs" };
const risk = { href: "https://www.investor.gov/introduction-investing/investing-basics/what-risk", label: "SEC Investor.gov — business, volatility and liquidity risks" };
const indicators = { href: "https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/overview", label: "Fidelity — historical technical-indicator concepts, not evidence of a profitable strategy" };
export const ARTICLE_REFERENCES: Record<string, { href: string; label: string }[]> = {
  "ai-bubble-vs-dot-com-bubble": [
    {
      "href": "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=254052",
      "label": "Source: Cooper, Dimitrov and Rau, “A Rose.Com by Any Other Name” (SSRN working paper)"
    },
    {
      "href": "https://www.sec.gov/Archives/edgar/data/1653909/000119312526164338/d34261dex991.htm",
      "label": "Source: Allbirds’ April 2026 announcement filed with the SEC"
    },
    {
      "href": "https://www.channelnewsasia.com/business/allbirds-shares-jump-over-500-plans-pivot-ai-sneakers-6058871",
      "label": "Source: Reuters’ report on Allbirds’ April 15, 2026 share-price move"
    },
    {
      "href": "https://www.sec.gov/Archives/edgar/data/1083243/000089155401501727/d25216-10k.txt",
      "label": "Source: Zap.Com’s 2000 annual report"
    },
    {
      "href": "https://www.sec.gov/Archives/edgar/data/109177/000089155401501824/d25270_10-k.txt",
      "label": "Source: Zapata’s 2000 annual report on its holdings"
    },
    {
      "href": "https://www.imf.org/en/Publications/GFSR/Issues/2026/10/13/global-financial-stability-report-october-2026",
      "label": "Source: IMF, October 2026 Global Financial Stability Report"
    },
    {
      "href": "https://www.nasdaq.com/articles/the-nasdaq-100r-index-meets-the-inflation-boogeyman%3A-what-happens-next",
      "label": "Source: Nasdaq’s account of the Nasdaq-100 peak-to-trough decline"
    }
  ],
  "what-is-paper-trading": [orders, risk],
  "how-to-read-stock-charts": [indicators],
  "crypto-vs-stocks": [{ href: "https://www.nyse.com/trade/trading-information", label: "NYSE — core sessions and trading calendar" }, { href: "https://www.investor.gov/introduction-investing/investing-basics/investment-products/crypto-asset-related-investments", label: "SEC Investor.gov — crypto holdings, listed securities and distinct risks" }, risk, { href: "https://bitcoin.org/bitcoin.pdf", label: "Bitcoin white paper — protocol design, not a valuation forecast" }],
  "trading-strategies-for-beginners": [orders, { href: "https://www.investor.gov/introduction-investing/investing-basics/glossary/dollar-cost-averaging", label: "SEC Investor.gov — scheduled dollar-cost averaging" }],
  "stock-market-index-etfs": [{ href: "https://www.spglobal.com/spdji/en/methodology/article/sp-us-indices-methodology/", label: "S&P DJI — US index methodology" }, { href: "https://www.spglobal.com/spdji/en/methodology/article/dow-jones-averages-methodology/", label: "S&P DJI — Dow Jones index methodology" }, { href: "https://indexes.nasdaq.com/Index/Overview/NDX", label: "Nasdaq — Nasdaq-100 definition" }, { href: "https://indexes.nasdaq.com/Index/Overview/COMP", label: "Nasdaq — Composite index overview" }, { href: "https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-2", label: "SEC Investor.gov — ETF shares, fund risks and diversification limits" }, risk, { href: "https://www.ssga.com/us/en/individual/etfs/spdr-sp-500-etf-trust-spy", label: "State Street — SPY objective, holdings and fund disclosures; consult dated documents" }],
  "how-to-build-a-portfolio": [risk, { href: "https://www.investor.gov/introduction-investing/getting-started/asset-allocation", label: "SEC Investor.gov — allocation and diversification" }],
  "risk-management-in-trading": [risk, orders],
  "market-orders-vs-limit-orders": [orders, { href: "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-14", label: "SEC Investor.gov — order lifetime and timing restrictions" }],
  "technical-indicators-rsi-macd-moving-averages": [indicators],
};
