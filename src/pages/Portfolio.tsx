import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { AIAssistant } from "@/components/AIAssistant";
import { PortfolioChart } from "@/components/PortfolioChart";
import { PortfolioAnalytics } from "@/components/PortfolioAnalytics";
import { RiskManagement } from "@/components/RiskManagement";
import { TradingJournal } from "@/components/TradingJournal";
import { TradeHistory } from "@/components/TradeHistory";
import { TradeAnalytics } from "@/components/TradeAnalytics";
import { PriceTicker } from "@/components/PriceTicker";
import { MegaFooter } from "@/components/MegaFooter";
import { SEOSection } from "@/components/SEOSection";
import { ContextualLinks } from "@/components/ContextualLinks";
import {
  getPortfolio,
  updatePositionPrices,
  savePortfolio,
} from "@/lib/portfolio";
import { ASSETS } from "@/lib/assets";
import { persistPrice, getPersistedPrices } from "@/lib/pricePersistence";
import { marketRequests } from "@/lib/marketDataClient";
import { quoteCoverageForHoldings, type QuoteCoverage } from "@/lib/quoteCoverage";
import { getAccountPortfolioHistory, getPortfolioHistory, recordSnapshot } from "@/lib/portfolioHistory";
import { calculateChangeFromEarlierSnapshot } from "@/lib/portfolio";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  DollarSign,
  PieChart,
   Bell,
  BellOff,
  Activity,
  Clock,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AIInsightSummary } from "@/components/portfolio/AIInsightSummary";
import { PositionsTable } from "@/components/portfolio/PositionsTable";
import { PortfolioRecoveryPanel } from "@/components/portfolio/PortfolioRecoveryPanel";
import { ScenarioBuilder } from "@/components/portfolio/ScenarioBuilder";
import { useToast } from "@/hooks/use-toast";
import {
  requestNotificationPermission,
  checkMilestones,
  initializeMilestones,
  getMilestoneState,
  milestoneAlertsEnabled,
  setMilestoneAlertsEnabled,
} from "@/lib/notifications";

import { useAuth } from "@/hooks/useAuth";
import { getAccountPortfolio, pushPortfolio, subscribeAccountPortfolio } from "@/lib/cloudPortfolio";
import { portfolioOwnerIs } from "@/lib/portfolioOwner";
import { useCourseProgress } from "@/hooks/useCourseProgress";
import { tradeReviewStage } from "@/lib/retentionLearning";
import { PRICE_REFRESH_COPY, priceLabel, quoteTimeLabel, snapshotPriceInfo } from "@/lib/practicePricing";
const emptyPortfolio = { cash: 0, totalValue: 0, positions: [], trades: [] };

export default function Portfolio() {
  const { user, loading: authLoading } = useAuth();
  const learningProgress = useCourseProgress();
  const tradeReview = tradeReviewStage(learningProgress);
  const userRef = useRef(user);
  userRef.current = user;
  const refreshBusy = useRef(false);
  const [guestQuoteCoverage, setQuoteCoverage] = useState<Record<string, QuoteCoverage>>({});
  const [guestQuoteLookupFailed, setQuoteLookupFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [browserPortfolio, setPortfolio] = useState(getPortfolio);
  const account = useSyncExternalStore(subscribeAccountPortfolio, () => getAccountPortfolio(user?.id), () => null);
  const accountUnavailable = authLoading || Boolean(user && !account?.portfolio);
  const accountPricing = account?.snapshot ? snapshotPriceInfo(account.snapshot.positions) : null;
  const portfolio = user ? account?.portfolio ?? emptyPortfolio : browserPortfolio;
  const accountJournals = user && portfolioOwnerIs(user.id)
    ? new Map(browserPortfolio.trades.map(trade => [trade.id, trade.journal]))
    : null;
  const tradesWithLocalNotes = accountJournals
    ? portfolio.trades.map(trade => ({ ...trade, journal: accountJournals.get(trade.id) ?? trade.journal }))
    : portfolio.trades;
  const history = user ? account?.snapshot ? getAccountPortfolioHistory(user.id, account.snapshot.cycle_id) : [] : getPortfolioHistory();
  const accountPositions = account?.snapshot?.positions ?? [];
  const quoteCoverage = user ? quoteCoverageForHoldings(accountPositions.map(position => position.asset_id),
    accountPositions.filter(position => position.priced_at).map(position => ({
      asset_id: position.asset_id, price: position.last_price, updated_at: position.priced_at,
      observed_at: position.observed_at, quote_status: position.quote_status,
    }))) : guestQuoteCoverage;
  const quoteLookupFailed = !user && guestQuoteLookupFailed;
  const [assets, setAssets] = useState(() => {
    // Hydrate from persisted prices for continuity
    const cached = getPersistedPrices();
    return ASSETS.map((a) => {
      const p = cached[a.id];
      return p && p.source !== 'simulated' ? { ...a, price: p.price, change: p.change, changePercent: p.changePercent } : a;
    });
  });
  const [dataStatus, setDataStatus] = useState<"live" | "delayed" | "cached" | "simulated">("cached");
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [secondsAgo, setSecondsAgo] = useState(0);
  const lastUpdatedRef = useRef(lastUpdated);
  lastUpdatedRef.current = lastUpdated;
  const assetsRef = useRef(assets);
  const isMounted = useRef(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(milestoneAlertsEnabled);
  const { toast } = useToast();

  useEffect(() => {
    assetsRef.current = assets;
  }, [assets]);

  useEffect(() => {
    const refresh = () => setPortfolio(getPortfolio());
    window.addEventListener('tradehq:portfolio-updated', refresh);
    return () => window.removeEventListener('tradehq:portfolio-updated', refresh);
  }, []);

  // Guests use the shared quote cache. Account provenance comes from the same
  // server snapshot as its value, even when the public quote cache advances.
  useEffect(() => {
    if (authLoading || user?.id) return;
    let active = true;
    const refreshCoverage = async () => {
      if (document.hidden) return;
      try {
        const rows = await marketRequests.snapshots();
        if (!active) return;
        const ids = getPortfolio().positions.map(p => p.asset.id);
        setQuoteCoverage(quoteCoverageForHoldings(ids, rows));
        setQuoteLookupFailed(false);
      } catch {
        if (active) setQuoteLookupFailed(true);
      }
    };
    void refreshCoverage();
    const timer = window.setInterval(() => void refreshCoverage(), 120_000);
    window.addEventListener("focus", refreshCoverage);
    return () => {
      active = false; clearInterval(timer);
      window.removeEventListener("focus", refreshCoverage);
    };
  }, [authLoading, user?.id, browserPortfolio.positions.map(p => p.asset.id).join(",")]);

  // Fetch real price for a single held asset
  const fetchLivePrice = useCallback(async (asset: typeof ASSETS[number]) => {
    try {
      const result = await marketRequests.request(asset);
      if (!Array.isArray(result.data)) {
        if (result.success && result.data && typeof result.data.price === "number" && result.data.price > 0) {
          const provenanceStatus = result.provenance?.status ?? result.data.provenance?.status;
          const normalizedStatus = provenanceStatus === "realtime"
            ? "live"
            : provenanceStatus === "simulated"
              ? "simulated"
              : "delayed";
          return {
            ...asset,
            price: result.data.price,
            change: typeof result.data.change24h === "number" ? result.data.change24h : asset.change,
            changePercent: typeof result.data.changePercent24h === "number" ? result.data.changePercent24h : asset.changePercent,
            _status: normalizedStatus as "live" | "delayed" | "simulated",
          };
        }
      }
    } catch (_err) { /* Preserve the last available guest quote on network failure. */ }
    return { ...asset, _status: "cached" as const };
  }, []);

  // Refresh held positions in staggered batches of 5
  const refreshHeldAssets = useCallback(async () => {
    if (refreshBusy.current) return;
    refreshBusy.current = true;
    if (isMounted.current) setRefreshing(true);
    try {
      if (userRef.current) {
        try { await pushPortfolio(userRef.current.id); }
        catch { /* The shared account view exposes the failure and last accepted snapshot. */ }
        return;
      }
      if (!portfolioOwnerIs(null)) return;
      const heldIds = new Set(getPortfolio().positions.map((p) => p.asset.id));
      if (heldIds.size === 0) return;
      const heldAssets = assetsRef.current.filter((a) => heldIds.has(a.id));
    const batchSize = 5;
    let anyLive = false;
    let anyDelayed = false;
    const updates = new Map<string, typeof ASSETS[number]>();

    for (let i = 0; i < heldAssets.length; i += batchSize) {
      if (!isMounted.current) break;
      const batch = heldAssets.slice(i, i + batchSize);
      const results = await Promise.allSettled(batch.map(fetchLivePrice));
      results.forEach((r) => {
        if (r.status === "fulfilled") {
          const u = r.value;
          if (u._status === "live") {
            anyLive = true;
            persistPrice(u.id, u.price, u.change, u.changePercent, "live");
          } else if (u._status === "delayed") {
            anyDelayed = true;
            persistPrice(u.id, u.price, u.change, u.changePercent, "delayed");
          } else if (u._status === "simulated") {
            persistPrice(u.id, u.price, u.change, u.changePercent, "simulated");
          }
          const { _status, ...clean } = u;
          updates.set(u.id, clean as typeof ASSETS[number]);
        }
      });
      if (i + batchSize < heldAssets.length) await new Promise((r) => setTimeout(r, 1000));
    }

    if (!isMounted.current || userRef.current || !portfolioOwnerIs(null)) return;
    const newAssets = assetsRef.current.map((a) => updates.get(a.id) ?? a);
    setAssets(newAssets);
    setDataStatus(anyLive ? "live" : anyDelayed ? "delayed" : "cached");
    setLastUpdated(new Date());

    // Recompute portfolio from the same freshly fetched prices shown in the UI.
    const fresh = updatePositionPrices(getPortfolio(), newAssets);
    setPortfolio(fresh);
    savePortfolio(fresh);
    const positionsValue = fresh.positions.reduce((s, p) => s + p.currentValue, 0);
    recordSnapshot(fresh.cash, positionsValue);

    checkMilestones(fresh.totalValue, (_m, label, type) => {
      const state = getMilestoneState();
      const profit = fresh.totalValue - state.initialValue;
      toast({
        title: `🎯 Milestone Reached: ${label}!`,
        description: `Your portfolio is now worth $${fresh.totalValue.toFixed(2)} (${profit >= 0 ? "+" : ""}$${profit.toFixed(2)})`,
        variant: type === "danger" ? "destructive" : "default",
      });
    });
    } finally {
      refreshBusy.current = false;
      if (isMounted.current) setRefreshing(false);
    }
  }, [fetchLivePrice, toast]);

  useEffect(() => {
    isMounted.current = true;
    // The shared realtime feed owns automatic account refreshes.
    // The guest dashboard retains its existing quote refresh.
    const refreshVisible = () => { if (!document.hidden && !userRef.current) void refreshHeldAssets(); };
    if (!authLoading && !userRef.current) {
      initializeMilestones(getPortfolio().totalValue);
      refreshVisible();
    }
    const liveInterval = setInterval(refreshVisible, 60000);
    document.addEventListener("visibilitychange", refreshVisible);
    window.addEventListener("focus", refreshVisible);

    // "Updated Xs ago" ticker
    const tickInterval = setInterval(() => {
      setSecondsAgo(Math.floor((Date.now() - lastUpdatedRef.current.getTime()) / 1000));
    }, 1000);

    return () => {
      isMounted.current = false;
      clearInterval(liveInterval);
      document.removeEventListener("visibilitychange", refreshVisible);
      window.removeEventListener("focus", refreshVisible);
      clearInterval(tickInterval);
    };
  }, [user?.id, authLoading, refreshHeldAssets]);

  useEffect(() => {
    setSecondsAgo(Math.floor((Date.now() - lastUpdatedRef.current.getTime()) / 1000));
  }, [lastUpdated]);

  const totalPositionValue = portfolio.positions.reduce(
    (sum, p) => sum + p.currentValue,
    0,
  );
  const totalProfitLoss = portfolio.positions.reduce(
    (sum, p) => sum + p.profitLoss,
    0,
  );
  const totalProfitLossPercent =
    totalPositionValue > 0
      ? (totalProfitLoss / (totalPositionValue - totalProfitLoss)) * 100
      : 0;

  const snapshotChange = calculateChangeFromEarlierSnapshot(portfolio.totalValue, history);

  // Approximate regular US equity schedule. Quote provenance controls valuation independently.
  const isMarketOpen = (() => {
    const now = new Date();
    const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
    const day = et.getDay();
    if (day === 0 || day === 6) return false;
    const minutes = et.getHours() * 60 + et.getMinutes();
    return minutes >= 570 && minutes < 960;
  })();


  const handleToggleNotifications = async () => {
    if (notificationsEnabled) {
      setMilestoneAlertsEnabled(false);
      setNotificationsEnabled(false);
      toast({
        title: "Notifications Disabled",
        description: "You won't receive milestone notifications",
      });
    } else {
      const permission = await requestNotificationPermission();

      if (permission === "granted") {
        setMilestoneAlertsEnabled(true);
        setNotificationsEnabled(true);
        toast({
          title: "Notifications Enabled!",
          description:
            "You'll receive alerts when you hit milestones like +10%, +50%, or -20%",
        });
      } else {
        toast({
          title: "Permission Denied",
          description: "Enable notifications in your browser settings",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>
          Portfolio Dashboard — Track Your $100K Virtual Trading Performance | TradeHQ
        </title>
        <meta
          name="description"
          content="Practice portfolio tracker with analytics, trading journal, performance charts and milestone alerts. See simulated P&L, positions and risk metrics in one dashboard."
        />
        <link rel="canonical" href="https://www.thetradehq.com/portfolio" />
        <meta name="robots" content="index, follow" />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Portfolio Dashboard — Track Your Virtual Trading Performance | TradeHQ"
        />
        <meta
          property="og:description"
          content="Simulated P&L, analytics, journal and risk-management tools for your $100K practice portfolio."
        />
        <meta property="og:url" content="https://www.thetradehq.com/portfolio" />
        <meta
          property="og:image"
          content="https://www.thetradehq.com/tradehq-preview-2026.png"
        />
        <meta property="og:image:width" content="1731" />
        <meta property="og:image:height" content="909" />
        <meta property="og:site_name" content="TradeHQ" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Portfolio Dashboard — TradeHQ" />
        <meta
          name="twitter:description"
          content="Review your virtual portfolio, calculated performance metrics and browser-held trading journal."
        />
        <meta
          name="twitter:image"
          content="https://www.thetradehq.com/tradehq-preview-2026.png"
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navigation />

        <main className="pt-20 pb-12">
          <div className="container mx-auto px-6 mb-6">
            <PriceTicker assets={assets} />
          </div>

          <div className="container mx-auto px-6">
            <header className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    Portfolio Dashboard
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1.5">
                    Your portfolio combines virtual cash and the current value of assets you hold. P&L means profit or loss.
                  </p>
                  {!accountUnavailable && portfolio.positions.length > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground" role="status" aria-live="polite">
                      {quoteLookupFailed ? "Provider status could not be checked; valuations may rely on older data." :
                        Object.keys(quoteCoverage).length === 0 ? "Checking quote sources for your holdings…" :
                        `${Object.values(quoteCoverage).filter(q => q.status === "simulator").length} simulator-only · ${Object.values(quoteCoverage).filter(q => q.status === "stale").length} stale · ${Object.values(quoteCoverage).filter(q => q.status === "previous_close").length} previous-close holdings. See each asset below.`}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground max-w-2xl leading-relaxed" data-portfolio-refresh-policy>
                    Confirmed virtual trades update cash, holdings and trade history immediately. Guest records stay in this browser, and holding prices can refresh while TradeHQ is open. Signed-in accounts sync about every minute while TradeHQ is open and when relevant server updates arrive. The server checks supported account holdings' reference prices about every five minutes, even while you're offline. Provider data may be delayed, cached or unavailable; this is not a tick-by-tick live trading feed.
                  </p>
                  {user && <div className="text-xs text-muted-foreground mt-3 max-w-2xl leading-relaxed">
                    <p>{PRICE_REFRESH_COPY} Account values are checked while TradeHQ is open and whenever supported server updates arrive.</p>
                    {accountPricing && <p className="mt-1">{priceLabel(accountPricing.status, accountPricing.observed)}. {quoteTimeLabel(accountPricing.fetched, accountPricing.observed)}</p>}
                    {account?.receivedAt && <p>Account snapshot received {new Date(account.receivedAt).toLocaleString()}.</p>}
                    {account?.error && <p role="status">Account refresh failed. {account.error} {account.portfolio
                      ? "Showing the last confirmed account snapshot. TradeHQ will retry automatically."
                      : "Account values are unavailable until a refresh succeeds."}</p>}
                  </div>}
                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-2xs font-medium border",
                        dataStatus === "live"
                          ? "bg-success/10 text-success border-success/30"
                          : dataStatus === "cached"
                          ? "bg-primary/10 text-primary border-primary/30"
                          : "bg-muted text-muted-foreground border-border",
                      )}
                    >
                      <span
                        className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          dataStatus === "live" ? "bg-success animate-pulse" : "bg-current",
                        )}
                      />
                      {user ? account?.portfolio ? "Account snapshot" : "Account snapshot pending" : dataStatus === "live" ? "Provider reference + simulation" : dataStatus === "delayed" ? "Provider reference + simulation" : dataStatus === "cached" ? "Cached practice data" : "Simulated"}
                    </span>
                    {!user && <span className="inline-flex items-center gap-1 text-2xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      Updated {secondsAgo}s ago
                    </span>}
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-2xs font-medium border",
                        isMarketOpen
                          ? "bg-success/10 text-success border-success/30"
                          : "bg-warning/10 text-warning border-warning/30",
                      )}
                    >
                      <Activity className="w-3 h-3" />
                      <span title="Weekday schedule in New York time. Holidays and early closes may differ.">{isMarketOpen ? "Usual US equity hours" : "Outside usual US equity hours"}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    onClick={() => void refreshHeldAssets()}
                    disabled={refreshing}
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs"
                    data-testid="portfolio-refresh"
                    aria-label={refreshing ? "Refreshing…" : "Refresh now: portfolio and available quotes"}
                  >
                    <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
                    {refreshing ? "Refreshing…" : "Refresh now"}
                  </Button>
                  <Button
                    onClick={handleToggleNotifications}
                    aria-pressed={notificationsEnabled}
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs"
                  >
                    {notificationsEnabled ? (
                      <Bell className="w-4 h-4" />
                    ) : (
                      <BellOff className="w-4 h-4" />
                    )}
                    {notificationsEnabled ? "Alerts On" : "Alerts"}
                  </Button>

               </div>
              </div>
            </header>

            {!user && !authLoading && portfolio.positions.length === 0 && portfolio.trades.length === 0 && <section aria-label="Begin your practice portfolio" className="mb-8 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 space-y-3">
              <h2 className="text-lg font-semibold">Begin your practice portfolio</h2>
              <p className="text-sm text-muted-foreground">Virtual cash is unspent practice money. A holding is an asset you keep in the simulator. Start with the quote-and-fee lesson, or explore an optional virtual order.</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button asChild className="min-h-11"><Link to="/start">Begin the free quote-and-fee lesson</Link></Button>
                <Button asChild variant="outline" className="min-h-11"><Link to="/trade">Open simulator (optional)</Link></Button>
              </div>
            </section>}
            <PortfolioRecoveryPanel signedIn={!!user} authLoading={authLoading} userId={user?.id ?? null} />

            {!accountUnavailable && portfolio.trades.length > 0 && tradeReview !== "recent" && (
              <section aria-label="Understand a recorded virtual order" className="mb-8 flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.13em] text-primary">Learn from your last trade</p>
                  <h2 className="mt-1 text-lg font-semibold">{tradeReview === "recall" ? "Can you recall what your trade taught you?" : "Know where your virtual cash went?"}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{tradeReview === "recall" ? "Try one optional recall question after a break. No streaks or trading targets." : "See your recorded trade's cost and fees, then answer one short question. Optional and free; this does not place another order."}</p>
                </div>
                <Link to={tradeReview === "recall" ? "/learn/trade-review?review=1" : "/learn/trade-review"} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{tradeReview === "recall" ? "Review one concept" : "Understand my trade"}</Link>
              </section>
            )}

            {accountUnavailable ? <p role="status" className="mb-12 text-sm text-muted-foreground">
              {account?.error ? "No confirmed account valuation is available." : "Loading your portfolio…"}
            </p> : <>
            <div className="mb-12">
              <PortfolioChart currentValue={portfolio.totalValue} history={history} account={Boolean(user)} receivedAt={account?.receivedAt} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-12">
              <div className="xl:col-span-2">
                <PortfolioAnalytics portfolio={portfolio} history={history} />
              </div>
              <div className="xl:col-span-1">
                <RiskManagement portfolio={portfolio} />
              </div>
            </div>

            <div className="mb-12">
              <ScenarioBuilder portfolio={portfolio} liveAssets={assets} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <Card className="p-5 bg-card/50 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Wallet className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground">Total Value</span>
                </div>
                <p className="text-2xl font-bold tabular-nums">
                  <span data-portfolio-total-value>${portfolio.totalValue.toFixed(2)}</span>
                </p>
                {snapshotChange ? (
                  <p
                    className={cn(
                      "text-2xs mt-0.5 tabular-nums",
                      snapshotChange.dollars >= 0 ? "text-success" : "text-destructive",
                    )}
                  >
                    {snapshotChange.dollars >= 0 ? "+" : ""}${snapshotChange.dollars.toFixed(2)}
                    {snapshotChange.percent !== null && ` (${snapshotChange.percent >= 0 ? "+" : ""}${snapshotChange.percent.toFixed(2)}%)`}
                    {" "}since <time dateTime={snapshotChange.baselineAt.toISOString()}>{snapshotChange.baselineAt.toLocaleString()}</time>
                  </p>
                ) : (
                  <p className="text-2xs text-muted-foreground mt-0.5">Cash + Positions</p>
                )}
              </Card>

              <Card className="p-5 bg-card/50 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-lg bg-success/20 flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-success" />
                  </div>
                  <span className="text-xs text-muted-foreground">Available Cash</span>
                </div>
                <p className="text-2xl font-bold tabular-nums">
                  ${portfolio.cash.toFixed(2)}
                </p>
                <p className="text-2xs text-muted-foreground mt-0.5">
                  Ready to deploy
                </p>
              </Card>

              <Card className="p-5 bg-card/50 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
                    <PieChart className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground">Invested</span>
                </div>
                <p className="text-2xl font-bold tabular-nums">
                  ${totalPositionValue.toFixed(2)}
                </p>
                <p className="text-2xs text-muted-foreground mt-0.5">
                  {portfolio.positions.length} position
                  {portfolio.positions.length !== 1 ? "s" : ""}
                </p>
              </Card>

              <Card className="p-5 bg-card/50 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center",
                      totalProfitLoss >= 0
                        ? "bg-success/20"
                        : "bg-destructive/20",
                    )}
                  >
                    {totalProfitLoss >= 0 ? (
                      <TrendingUp className="w-4 h-4 text-success" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-destructive" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Unrealized P&amp;L
                  </span>
                </div>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums",
                    totalProfitLoss >= 0 ? "text-success" : "text-destructive",
                  )}
                >
                  {totalProfitLoss >= 0 ? "+" : ""}
                  ${totalProfitLoss.toFixed(2)}
                </p>
                <p
                  className={cn(
                    "text-2xs mt-0.5",
                    totalProfitLoss >= 0 ? "text-success" : "text-destructive",
                  )}
                >
                  {totalProfitLoss >= 0 ? "+" : ""}
                  {totalProfitLossPercent.toFixed(2)}% overall
                </p>
              </Card>
            </div>

            <div className="mb-8">
              <AIInsightSummary portfolio={portfolio} />
            </div>

            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-5">Positions</h2>
              <PositionsTable positions={portfolio.positions} quoteCoverage={quoteCoverage} />
            </div>

            <div className="mb-12">
              <h2 className="text-3xl font-bold mb-6">Trade Performance</h2>
              <TradeAnalytics portfolio={portfolio} />
            </div>

            <div className="mb-12">
              <TradingJournal trades={tradesWithLocalNotes} />
            </div>

            <div className="mb-12">
              <TradeHistory trades={tradesWithLocalNotes} />
            </div>

            </>}
            <ContextualLinks variant="portfolio" />

            <SEOSection
              path="/portfolio"
              faqHeading="Portfolio"
              breadcrumbs={[{ label: "Portfolio" }]}
              faqs={[
                {
                  question: "What does the TradeHQ portfolio tracker show?",
                  answer:
                    "It tracks simulated positions, realized and unrealized P&L, change from a saved snapshot, maximum drawdown, open-position P&L dispersion, allocation snapshots and a rule-based educational summary of current holdings and portfolio exposure. Asset prices may be live, cached, delayed or simulated depending on data availability.",
                },
                {
                  question: "Are the portfolio statistics based on real prices?",
                  answer:
                    "Not always. TradeHQ can use live, cached, delayed or simulated quotes depending on the asset and data availability. Status badges indicate the source when available. The portfolio is an educational simulation, not a brokerage account.",
                },
                {
                  question: "How do I reset my virtual portfolio?",
                  answer:
                    "Guest records are browser-held; clearing site data removes the local copy. Signed-in cash, positions and server-recorded trades can restore from the account copy when the service is available. Clearing browser data does not delete or reset that account copy. Earlier guest trade history and journals remain browser-held. Signed-in lessons and beginner-journey progress can sync privately when online.",
                },
              ]}
            />
          </div>
        </main>

        {!accountUnavailable && <AIAssistant portfolio={portfolio} assets={assets} />}
        <MegaFooter />
      </div>
    </>
  );
}
