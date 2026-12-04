import { useState, useEffect, useCallback, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { AssetSearchDropdown } from "@/components/trading/AssetSearchDropdown";
import { MinimalistAreaChart } from "@/components/trading/MinimalistAreaChart";
import { MinimalistOrderPanel } from "@/components/trading/MinimalistOrderPanel";
import { AssetContextCard } from "@/components/trading/AssetContextCard";
import { MarketInsightPanel } from "@/components/trading/MarketInsightPanel";
import { NeuralPulseChart } from "@/components/trading/NeuralPulseChart";
import { MinimalistPortfolioBar } from "@/components/trading/MinimalistPortfolioBar";
import { AIMentor } from "@/components/trading/AIMentor";
import { ChartSkeleton } from "@/components/trading/ChartSkeleton";
import { MobileOrderDrawer } from "@/components/trading/MobileOrderDrawer";
import { LiveDataToggle } from "@/components/trading/LiveDataToggle";
import { MegaFooter } from "@/components/MegaFooter";
import { SEOSection } from "@/components/SEOSection";
import { ASSETS, formatPrice } from "@/lib/assets";
import { Asset, JournalEntry } from "@/lib/types";
import {
  getPortfolio,
  executeTrade,
  updatePositionPrices,
  savePortfolio,
  saveTradeJournal,
} from "@/lib/portfolio";
import { portfolioOwnerIs } from '@/lib/portfolioOwner';
import { getFavorites, toggleFavorite } from "@/lib/favorites";
import { recordLoss } from "@/components/trading/RevengeTradingBlocker";
import { useToast } from "@/hooks/use-toast";
import { persistPrice, getPersistedPrices } from "@/lib/pricePersistence";
import { refreshAssetSnapshots } from "@/lib/marketDataClient";
import type { PickerQuoteOrigin } from "@/lib/assetPickerPresentation";
import { markJourneyTrade } from "@/lib/beginnerJourney";
import { trackLearningMilestone } from "@/lib/learningTelemetry";

import { RecordedOrderReview } from "@/components/trading/RecordedOrderReview";

export default function Trade() {
  const { symbol } = useParams();
  const [query] = useSearchParams();
  const guidedPractice = query.get("journey") === "1";
  const [postTradeLesson, setPostTradeLesson] = useState<{ symbol: string; side: "buy" | "sell"; tradeId?: string; ownerId: string | null } | null>(null);
  const [portfolio, setPortfolio] = useState(getPortfolio());
  useEffect(() => {
    const refresh = () => setPortfolio(getPortfolio());
    window.addEventListener("tradehq:portfolio-updated", refresh);
    return () => window.removeEventListener("tradehq:portfolio-updated", refresh);
  }, []);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const isMounted = useRef(true);
  const isRefreshing = useRef(false);
  const assetsRef = useRef<Asset[]>([]);
  const [snapshotAssetIds, setSnapshotAssetIds] = useState<Set<string>>(new Set());
  const [quoteOrigins, setQuoteOrigins] = useState<Record<string, PickerQuoteOrigin>>({});

  useEffect(() => {
    assetsRef.current = assets;
  }, [assets]);

  const refreshAllAssets = useCallback(async () => {
    if (!isMounted.current || isRefreshing.current || document.hidden || assetsRef.current.length === 0) return;
    isRefreshing.current = true;
    try {
      // One database snapshot read serves the whole list. Never call every provider per visitor.
      const result = await refreshAssetSnapshots(assetsRef.current);
      if (isMounted.current) {
        setAssets(result.assets);
        setPortfolio(current => updatePositionPrices(current, result.assets));
        setSnapshotAssetIds(previous => new Set([...previous, ...result.providerIds]));
        setQuoteOrigins(previous => {
          const next = { ...previous };
          for (const id of result.providerIds) next[id] = "provider";
          return next;
        });
      }
    } catch { /* Keep the last known prices without fabricating movement. */ }
    finally { isRefreshing.current = false; }
  }, []);

  useEffect(() => {
    isMounted.current = true;

    const validAssets = ASSETS.filter(
      (asset) =>
        asset &&
        typeof asset.price === "number" &&
        !isNaN(asset.price) &&
        asset.price > 0 &&
        typeof asset.change === "number" &&
        typeof asset.changePercent === "number",
    );

    // Hydrate from persisted prices
    const cached = getPersistedPrices();
    const cachedSnapshotIds = new Set<string>();
    const initialQuoteOrigins: Record<string, PickerQuoteOrigin> = {};
    const hydratedAssets = validAssets.map(a => {
      const p = cached[a.id];
      if (!p || p.source === 'simulated') return a;
      cachedSnapshotIds.add(a.id);
      initialQuoteOrigins[a.id] = "saved";
      return { ...a, price: p.price, change: p.change, changePercent: p.changePercent };
    });

    setTimeout(() => {
      if (!isMounted.current) return;

      setAssets(hydratedAssets);
      setSnapshotAssetIds(cachedSnapshotIds);
      setQuoteOrigins(initialQuoteOrigins);
      setPortfolio(updatePositionPrices(getPortfolio(), hydratedAssets));

      if (symbol) {
        const match = hydratedAssets.find(
          (a) => a.symbol.toUpperCase() === symbol.toUpperCase(),
        );
        setSelectedAsset(match || hydratedAssets[0] || null);
      } else {
        setSelectedAsset((guidedPractice ? hydratedAssets.find(a => a.symbol === "AAPL") : null) || hydratedAssets[0] || null);
      }

      setIsLoading(false);
    }, 400);

    setFavorites(getFavorites());

    return () => {
      isMounted.current = false;
    };
  }, [symbol, guidedPractice]);

  useEffect(() => {
    if (isLoading || assets.length === 0) return;

    const initialRefresh = setTimeout(refreshAllAssets, 2000);
    const interval = setInterval(refreshAllAssets, 120000);

    return () => {
      clearTimeout(initialRefresh);
      clearInterval(interval);
    };
  }, [isLoading, refreshAllAssets]);

  useEffect(() => {
    if (selectedAsset && isMounted.current && assets.length > 0) {
      const updated = assets.find((a) => a.id === selectedAsset.id);
      if (updated && updated.price !== selectedAsset.price) {
        setSelectedAsset(updated);
      }
    }
  }, [assets, selectedAsset?.id]);

  const handleTrade = useCallback(
    async (
      asset: Asset,
      type: "buy" | "sell",
      quantity: number,
      _orderType?: string,
      _limitPrice?: number,
      rationale?: string,
    ) => {
      let result: Awaited<ReturnType<typeof executeTrade>>;
      try {
        result = await executeTrade(portfolio, asset, type, quantity);
      } catch {
        toast({ title: "Virtual order not confirmed", description: "A service error interrupted this practice order. No success was confirmed.", variant: "destructive" });
        trackLearningMilestone("Virtual Practice Order Rejected");
        return false;
      }

      if (result.success && result.portfolio) {
        if (!portfolioOwnerIs(result.ownerId ?? null)) return false;
        if (rationale && result.portfolio.trades.length > 0) {
          const journalEntry: JournalEntry = {
            notes: "",
            emotions: [],
            reasoning: rationale,
          };

          const updated = saveTradeJournal(result.tradeId ?? result.portfolio.trades[0].id, journalEntry, result.ownerId ?? null);
          if (updated) result.portfolio = updated;
        }

        if (type === "sell") {
          const position = portfolio.positions.find(
            (p) => p.asset.id === asset.id,
          );
          if (position && position.profitLoss < 0) {
            recordLoss();
          }
        }

        setPortfolio(getPortfolio());
        setPostTradeLesson({ symbol: asset.symbol, side: type, tradeId: result.tradeId, ownerId: result.ownerId ?? null });
        const journeyTrade = result.portfolio.trades.find(trade => trade.id === result.tradeId);
        if (guidedPractice && journeyTrade) {
          markJourneyTrade(journeyTrade);
        }

        if (!guidedPractice) toast({
          title: `${type === "buy" ? "🟢" : "🔴"} Order Executed`,
          description: result.message,
        });
        trackLearningMilestone("Virtual Practice Order Confirmed");
        return true;
      } else {
        toast({
          title: "Order Failed",
          description: result.message,
          variant: "destructive",
        });
        trackLearningMilestone("Virtual Practice Order Rejected");
        return false;
      }
    },
    [portfolio, toast, guidedPractice],
  );

  const handleToggleFavorite = useCallback((assetId: string) => {
    toggleFavorite(assetId);
    setFavorites(getFavorites());
  }, []);

  const handleAssetSelect = useCallback((asset: Asset) => {
    setSelectedAsset(asset);
  }, []);

  const pageTitle = symbol
    ? `Trade ${symbol.toUpperCase()} — Free Simulator with $100K Virtual Cash | TradeHQ`
    : "Free Trading Simulator — Buy Stocks, ETFs & Crypto with $100K | TradeHQ";

  const pageDescription = symbol
    ? `Practice trading ${symbol.toUpperCase()} with $100,000 virtual cash. Charts may use live, cached, delayed or simulated data. No real money is involved.`
    : "Use our free trading simulator to practise stocks, ETFs and crypto with $100K virtual money. Market data may be live, cached, delayed or simulated. No real money is involved.";

  const pageUrl = `https://www.thetradehq.com/trade${
    symbol ? `/${symbol.toLowerCase()}` : ""
  }`;

  const guidedGuidance = guidedPractice ? (
    <p className="rounded-xl bg-primary/5 p-3 text-sm leading-relaxed">
      Amount is the number of units, for example 1. Buy adds a holding; Sell removes units you already hold.
      {" "}Use this panel's price and 0.1% fee to check the cash estimate; chart inputs can differ. The final Buy or Sell button records your virtual order.
    </p>
  ) : null;
  const guidedConfirmation = guidedPractice && postTradeLesson?.tradeId
    && portfolioOwnerIs(postTradeLesson.ownerId)
    && portfolio.trades.some(trade => trade.id === postTradeLesson.tradeId)
    ? <RecordedOrderReview tradeId={postTradeLesson.tradeId} symbol={postTradeLesson.symbol} side={postTradeLesson.side} journey onDismiss={() => setPostTradeLesson(null)} />
    : null;
  const mobileOrderPanel = selectedAsset && !isLoading ? (
    <MobileOrderDrawer asset={selectedAsset} availableCash={portfolio.cash} portfolio={portfolio}
      onTrade={handleTrade} guidance={guidedGuidance} confirmation={guidedConfirmation} keepOpenOnConfirmation={guidedPractice} />
  ) : null;

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta name="robots" content="index, follow" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta
          property="og:image"
          content="https://www.thetradehq.com/tradehq-preview-2026.png"
        />
        <meta property="og:image:width" content="1731" />
        <meta property="og:image:height" content="909" />
        <meta property="og:site_name" content="TradeHQ" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta
          name="twitter:image"
          content="https://www.thetradehq.com/tradehq-preview-2026.png"
        />
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />

        <main className="flex-1 container mx-auto px-4 pt-20 pb-6 space-y-4 max-w-7xl">
          {guidedPractice && <div className="rounded-2xl border border-primary/40 bg-primary/5 p-4 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div><strong>Beginner journey · guided virtual trade</strong><p className="text-muted-foreground mt-1">{selectedAsset ? `${selectedAsset.name} (${selectedAsset.symbol}) is selected for practice.` : "Choose a practice asset."} Use the order panel to choose a quantity and review its price, fee and cash estimate. You decide whether to submit. After a successful order, choose Review cash and holding to return to this guide.</p></div>
            <Link to="/start" className="font-semibold text-primary whitespace-nowrap underline underline-offset-4">Back to my journey</Link>
          </div>}
          {postTradeLesson && !guidedPractice && portfolioOwnerIs(postTradeLesson.ownerId) && (
            <section aria-label="Learn from this simulated order" role="status"
              className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/[0.06] p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">Your virtual {postTradeLesson.side} order was recorded.</p>
                <p className="mt-1 text-muted-foreground">
                  {postTradeLesson.side === "buy"
                    ? "A purchase uses virtual cash for the position and the simulated fee. The displayed quote may not be the execution price."
                    : "A sale reduces your virtual holdings and changes cash after the simulated fee. Review the recorded price rather than assume the earlier quote."}
                  {" "}Want to understand how this works?
                </p>
              </div>
              <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <Link to="/learn/trade-review"
                  state={{ tradeId: postTradeLesson.tradeId }}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  Understand this virtual trade
                </Link>
                <button type="button" onClick={() => setPostTradeLesson(null)}
                  className="min-h-11 rounded-xl px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  Dismiss
                </button>
              </div>
            </section>
          )}
          <header className="pt-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              Practice Trading Terminal{selectedAsset ? ` — ${selectedAsset.name} (${selectedAsset.symbol})` : ""}
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground mt-1 max-w-3xl">
              Place simulated buy and sell orders across crypto, stocks, ETFs, forex and
              commodities with $100,000 in virtual cash. Quotes and charts may use provider data, delayed prices or simulated values.
              Check the source and freshness labels for each input where available. (Educational simulation only — not
              financial advice.)
            </p>
          </header>

          {guidedPractice && <div className="lg:hidden" data-testid="guided-mobile-order-panel">{mobileOrderPanel}</div>}
          <MinimalistPortfolioBar portfolio={portfolio} />

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <AssetSearchDropdown
              assets={assets}
              selectedAsset={selectedAsset}
              favorites={favorites}
              quoteOrigins={quoteOrigins}
              onSelectAsset={handleAssetSelect}
              onToggleFavorite={handleToggleFavorite}
            />

            <LiveDataToggle
              asset={selectedAsset}
              onLiveDataReceived={(livePrice, isLive) => {
                if (isLive && selectedAsset && Number.isFinite(livePrice) && livePrice > 0) {
                  setQuoteOrigins(previous => previous[selectedAsset.id] === "provider" ? previous : { ...previous, [selectedAsset.id]: "provider" });
                }
                if (
                  isLive &&
                  selectedAsset &&
                  livePrice !== selectedAsset.price &&
                  typeof livePrice === "number" &&
                  livePrice > 0
                ) {
                  setAssets((prev) => {
                    const nextAssets = prev.map((a) =>
                      a.id === selectedAsset.id
                        ? { ...a, price: livePrice }
                        : a,
                    );
                    setPortfolio((current) => updatePositionPrices(current, nextAssets));
                    return nextAssets;
                  });
                }
              }}
            />
          </div>

          {selectedAsset && !isLoading && (
            <AssetContextCard asset={selectedAsset} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="glass-tactile border-chrome rounded-2xl h-[500px] overflow-hidden">
                {isLoading ? (
                  <ChartSkeleton />
                ) : (
                  selectedAsset && <MinimalistAreaChart asset={selectedAsset} />
                )}
              </div>

              {selectedAsset && !isLoading && (
                <MarketInsightPanel asset={selectedAsset} />
              )}
            </div>

            <div className="hidden lg:block">
              <MinimalistOrderPanel
                asset={selectedAsset}
                availableCash={portfolio.cash}
                portfolio={portfolio}
                onTrade={handleTrade}
                guidance={guidedGuidance}
                confirmation={guidedConfirmation}
              />
            </div>
          </div>

          {selectedAsset && !isLoading && (
            <NeuralPulseChart asset={selectedAsset} height={360} />
          )}

          {!guidedPractice && <div className="lg:hidden">{mobileOrderPanel}</div>}

          {assets.length > 1 && (
            <section className="mt-10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold tracking-tight">
                  Explore Markets
                </h3>
                <Link
                  to="/markets"
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  View All <span aria-hidden>→</span>
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {assets
                  .filter((a) => a.id !== selectedAsset?.id)
                  .slice(0, 12)
                  .map((asset) => {
                    const isUp = asset.changePercent >= 0;

                    return (
                      <Link
                        key={asset.id}
                        to={`/trade/${asset.id}`}
                        className="group relative glass-tactile rounded-xl p-4 border-chrome hover:border-primary/30 transition-all duration-200 hover:scale-[1.03]"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                            {asset.symbol}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              isUp
                                ? "bg-profit/10 text-profit"
                                : "bg-loss/10 text-loss"
                            }`}
                          >
                            {isUp ? "+" : ""}
                            {asset.changePercent.toFixed(1)}%
                          </span>
                        </div>

                        <p className="text-[11px] text-muted-foreground truncate">
                          {asset.name}
                        </p>

                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs font-medium text-foreground/80">
                            $
                            {formatPrice(asset.price, asset.type)}
                          </p>
                          <span className={`text-[8px] font-medium px-1 py-0.5 rounded ${
                            snapshotAssetIds.has(asset.id)
                              ? 'bg-green-500/10 text-green-500'
                              : 'bg-muted/50 text-muted-foreground'
                          }`}>
                            {snapshotAssetIds.has(asset.id) ? 'SNAPSHOT' : 'FIXED'}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </section>
          )}
        </main>

        <AIMentor
          portfolio={portfolio}
          assets={assets}
          selectedAsset={selectedAsset}
        />
        <div className="container mx-auto px-4 md:px-6 mt-8">
          <SEOSection
            path="/trade"
            faqHeading="Trading Simulator"
            breadcrumbs={[{ label: "Trade Simulator" }]}
            faqs={[
              {
                question: "Is the TradeHQ trading simulator free to use?",
                answer:
                  "Yes. TradeHQ lets guests practise with $100,000 in virtual cash without signup or a credit card. There are no real-money charges; simulated buy and sell orders include a 0.1% virtual transaction fee. (Educational simulation only — not financial advice.)",
              },
              {
                question: "Are the prices on the trading simulator real?",
                answer:
                  "Data availability differs by asset. TradeHQ may use live, cached, delayed or simulated quotes, and the interface labels the source when available. Treat all prices as educational rather than execution-quality brokerage data.",
              },
              {
                question: "What can I trade on TradeHQ?",
                answer:
                  "170 practice instruments across five asset classes: cryptocurrencies (BTC, ETH, SOL…), US stocks (AAPL, NVDA, TSLA…), ETFs (SPY, QQQ, VOO…), major forex pairs and commodities like gold and oil — all in one simulated portfolio.",
              },
              {
                question: "Can I lose real money on TradeHQ?",
                answer:
                  "No. Every trade uses virtual currency only — no real funds are ever at risk. TradeHQ is built purely for education and practice. (Educational simulation only — not financial advice.)",
              },
              {
                question: "How do I start practice trading?",
                answer:
                  "Choose an asset from the market cards or asset selector, set a virtual order size, then select Buy or Sell. Guest orders are stored in this browser; signed-in account orders and cash/positions are server-recorded when the service is available.",
              },
            ]}
          />
        </div>
        <MegaFooter />
      </div>
    </>
  );
}
