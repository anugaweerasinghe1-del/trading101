import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { PageTransition } from "@/components/PageTransition";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { AuthProvider } from "@/hooks/useAuth";
import { recordVisit } from "@/lib/lastVisit";
import { snapshotWatchlist } from "@/lib/watchlistDiff";
import { ConsentBanner } from "@/components/ConsentBanner";
import { ReleaseNotices } from "@/components/ReleaseNotices";
import { CloudLearningProgressSync } from "@/components/courses/CloudLearningProgressSync";
import { PortfolioLiveUpdates } from "@/components/PortfolioLiveUpdates";

import { ChristmasSnow } from "@/components/christmas/ChristmasDecorations";
import { ChristmasEntry } from "@/components/christmas/ChristmasEntry";
import { christmasSeason } from "@/lib/christmasSeason";

import Index from "./pages/Index";
import { RoutePublisherNotes } from "./components/RoutePublisherNotes";
import { RouteLoadError } from "./components/RouteLoadError";

const Christmas = lazy(() => import("./pages/Christmas"));
const Trade = lazy(() => import("./pages/Trade"));
const TradeAsset = lazy(() => import("./pages/TradeAsset"));
const Markets = lazy(() => import("./pages/Markets"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const Learn = lazy(() => import("./pages/Learn"));
const BeginnerJourney = lazy(() => import("./pages/BeginnerJourney"));
const LessonDetail = lazy(() => import("./pages/LessonDetail"));
const TradeLearningReview = lazy(() => import("./pages/TradeLearningReview"));
const LearnTradingGuide = lazy(() => import("./pages/LearnTradingGuide"));
const AIMentor = lazy(() => import("./pages/AIMentor"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const SectorPillar = lazy(() => import("./pages/SectorPillar"));
const WikiTerm = lazy(() => import("./pages/WikiTerm"));
const WikiIndex = lazy(() => import("./pages/WikiIndex"));
const NicheAsset = lazy(() => import("./pages/NicheAsset"));
const SEOAudit = lazy(() => import("./pages/SEOAudit"));
const AdminValidator = lazy(() => import("./pages/AdminValidator"));
const AdminEditor = lazy(() => import("./pages/AdminEditor"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const LearnArticle = lazy(() => import("./pages/LearnArticle"));
const Daily = lazy(() => import("./pages/Daily"));
const PracticeArena = lazy(() => import("./pages/PracticeArena"));
const CompanyInContext = lazy(() => import("./pages/CompanyInContext"));
const Reviews = lazy(() => import("./pages/Reviews"));
const AdminReviews = lazy(() => import("./pages/AdminReviews"));
const AdminDaily = lazy(() => import("./pages/AdminDaily"));
const AdminCourses = lazy(() => import("./pages/AdminCourses"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminNewsletter = lazy(() => import("./pages/AdminNewsletter"));
const AdminMarketExplained = lazy(() => import("./pages/AdminMarketExplained"));
const MarketExplainedFallback = lazy(() => import("./pages/MarketExplainedFallback"));
const NewsletterPage = lazy(() => import("./pages/NewsletterPage"));
const AdminAIAssistant = lazy(() => import("./pages/AdminAIAssistant"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const WhatsNew = lazy(() => import("./pages/WhatsNew"));
const Compare = lazy(() => import("./pages/Compare"));
const CompareIndex = lazy(() => import("./pages/Compare").then(m => ({ default: m.CompareIndex })));
const HowToTrade = lazy(() => import("./pages/HowToTrade"));
const HowToTradeIndex = lazy(() => import("./pages/HowToTrade").then(m => ({ default: m.HowToTradeIndex })));
const Strategy = lazy(() => import("./pages/Strategy"));
const StrategyIndex = lazy(() => import("./pages/Strategy").then(m => ({ default: m.StrategyIndex })));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Courses = lazy(() => import("./pages/Courses"));
const CourseTrack = lazy(() => import("./pages/CourseTrack"));
const CourseLesson = lazy(() => import("./pages/CourseLesson"));
const CountryGuide = lazy(() => import("./pages/CountryGuide"));
const CountryGuideIndex = lazy(() => import("./pages/CountryGuide").then(m => ({ default: m.CountryGuideIndex })));
const TraderProfile = lazy(() => import("./pages/TraderProfile"));
const TrophyCabinet = lazy(() => import("./pages/TrophyCabinet"));
const CertificateVerification = lazy(() => import("./pages/CertificateVerification"));
const PublicTrader = lazy(() => import("./pages/PublicTrader"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Challenge = lazy(() => import("./pages/Challenge"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5 } },
});

/** React Router does not reset the browser's scroll position automatically.
 * Force new page visits (including browser back/forward) to begin at the top.
 * Deliberate #section deep links are the only exception.
 */
function RouteScrollManager() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useLayoutEffect(() => {
    if (!hash) {
      // Scroll restoration can run before the lazy destination mounts. Later
      // page hydration may restore the previous page's lower scroll position.
      // Retry briefly, but NEVER fight an intentional wheel/touch/key scroll.
      let userInteracted = false;
      const interacted = () => { userInteracted = true; };
      // Honour explicit scrolling by the user, browser and other UI controls.
      // A position above zero during the next scroll event cannot be caused
      // by our own scroll-to-top action, which always targets zero.
      const onScroll = () => { if (window.scrollY > 1) interacted(); };
      const keyboardScroll = (event: KeyboardEvent) => {
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) interacted();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("wheel", interacted, { passive: true });
      window.addEventListener("touchstart", interacted, { passive: true });
      window.addEventListener("keydown", keyboardScroll);
      const scrollToTopIfIdle = () => {
        if (!userInteracted) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      };
      scrollToTopIfIdle();
      const frame = requestAnimationFrame(scrollToTopIfIdle);
      const timeouts = [150, 500, 900].map(ms => window.setTimeout(scrollToTopIfIdle, ms));
      return () => {
        cancelAnimationFrame(frame);
        timeouts.forEach(window.clearTimeout);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("wheel", interacted);
        window.removeEventListener("touchstart", interacted);
        window.removeEventListener("keydown", keyboardScroll);
      };
    }

    // Respect intentional deep links after the lazy route has rendered.
    let id: string;
    try { id = decodeURIComponent(hash.slice(1)); }
    catch { id = hash.slice(1); }
    let userInteracted = false;
    const interacted = () => { userInteracted = true; };
    window.addEventListener("pointerdown", interacted, { passive: true });
    window.addEventListener("wheel", interacted, { passive: true });
    window.addEventListener("touchstart", interacted, { passive: true });
    window.addEventListener("keydown", interacted);
    const jumpToAnchor = () => {
      if (userInteracted) return false;
      const element = document.getElementById(id);
      if (!element) return false;
      window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + window.scrollY - 88), behavior: "instant" });
      return true;
    };
    const attempts = [0, 250, 750].map(delay => window.setTimeout(jumpToAnchor, delay));
    return () => {
      attempts.forEach(window.clearTimeout);
      window.removeEventListener("pointerdown", interacted);
      window.removeEventListener("wheel", interacted);
      window.removeEventListener("touchstart", interacted);
      window.removeEventListener("keydown", interacted);
    };
  }, [pathname, hash]);

  return null;
}

/** Sync a trade made in a different browser tab without writing back to
 * storage. The same-tab event is already emitted by savePortfolio().
 */
function CrossTabPortfolioSync() {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === "tradehq_portfolio") {
        window.dispatchEvent(new Event("tradehq:portfolio-updated"));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  // Track last visited route for the "Continue where you left off" hook.
  useEffect(() => {
    recordVisit(location.pathname);
  }, [location.pathname]);

  return (
    <Suspense fallback={
      <main data-route-loading aria-busy="true" className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <div role="status" aria-live="polite">
            <h1 className="text-2xl font-semibold text-foreground">Loading your page</h1>
            <p className="mt-3 text-muted-foreground">Your TradeHQ page is on its way. Please wait a moment while we get it ready.</p>
          </div>
          <a href="/" className="mt-6 inline-block text-primary underline underline-offset-4">Return to TradeHQ home</a>
        </div>
      </main>
    }>
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          {christmasSeason.enabled && <Route path={christmasSeason.path} element={<Christmas />} />}
          <Route path="/" element={<Index />} />
          <Route path="/trade" element={<Trade />} />
          <Route path="/trade/:symbol" element={<TradeAsset />} />
          <Route path="/markets" element={<Markets />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/trade-review" element={<TradeLearningReview />} />
          <Route path="/start" element={<BeginnerJourney />} />
          <Route path="/learn/article/:slug" element={<LearnArticle />} />
          <Route path="/learn/how-to-read-stock-charts" element={<Navigate to="/learn/article/how-to-read-stock-charts" replace />} />
          <Route path="/learn/trading-strategies-for-beginners" element={<Navigate to="/learn/article/trading-strategies-for-beginners" replace />} />
          <Route path="/learn/what-is-paper-trading" element={<Navigate to="/learn/article/what-is-paper-trading" replace />} />
          <Route path="/learn/how-to-build-a-portfolio" element={<Navigate to="/learn/article/how-to-build-a-portfolio" replace />} />
          <Route path="/learn/crypto-vs-stocks" element={<Navigate to="/learn/article/crypto-vs-stocks" replace />} />
          <Route path="/learn/stock-market-index-etfs" element={<Navigate to="/learn/article/stock-market-index-etfs" replace />} />
          <Route path="/learn/risk-management-in-trading" element={<Navigate to="/learn/article/risk-management-in-trading" replace />} />
          <Route path="/learn/:lessonId" element={<LessonDetail />} />
          <Route path="/learn-trading-guide" element={<LearnTradingGuide />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/ai-mentor" element={<AIMentor />} />
          <Route path="/daily" element={<Daily />} />
          <Route path="/practice" element={<PracticeArena />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/whats-new" element={<WhatsNew />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/compare" element={<CompareIndex />} />
          <Route path="/compare/:slug" element={<Compare />} />
          <Route path="/how-to-trade" element={<HowToTradeIndex />} />
          <Route path="/how-to-trade/:symbol" element={<HowToTrade />} />
          <Route path="/strategy" element={<StrategyIndex />} />
          <Route path="/strategy/:slug" element={<Strategy />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:trackSlug" element={<CourseTrack />} />
          <Route path="/courses/:trackSlug/:lessonSlug" element={<CourseLesson />} />
          <Route path="/learn/country" element={<CountryGuideIndex />} />
          <Route path="/learn/country/:country" element={<CountryGuide />} />
          <Route path="/trader/me" element={<TraderProfile />} />
          <Route path="/achievements" element={<TrophyCabinet />} />
          <Route path="/certificate/verify" element={<CertificateVerification />} />
          <Route path="/trader/:username" element={<PublicTrader />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/challenge" element={<Challenge />} />
          <Route path="/challenge/:code" element={<Challenge />} />
          <Route path="/market-explained" element={<MarketExplainedFallback />} />
          <Route path="/market-explained/:slug" element={<MarketExplainedFallback />} />
          <Route path="/newsletter" element={<NewsletterPage />} />
          <Route path="/newsletter/confirm" element={<NewsletterPage />} />
          <Route path="/newsletter/unsubscribe" element={<NewsletterPage />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/sectors/:sectorId" element={<SectorPillar />} />
          <Route path="/wiki" element={<WikiIndex />} />
          <Route path="/wiki/:slug" element={<WikiTerm />} />
          <Route path="/niche/:symbol" element={<NicheAsset />} />

          {/* ADMIN ROUTES — existing desks preserved */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/ai" element={<AdminAIAssistant />} />
          <Route path="/admin/seo-audit" element={<SEOAudit />} />
          <Route path="/admin/validator" element={<AdminValidator />} />
          <Route path="/admin/editor" element={<AdminEditor />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />
          <Route path="/admin/daily" element={<AdminDaily />} />
          <Route path="/admin/newsletter" element={<AdminNewsletter />} />
          <Route path="/admin/market-explained" element={<AdminMarketExplained />} />
          <Route path="/admin/courses" element={<AdminCourses />} />

          {/* CATCH-ALL */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageTransition>
    </Suspense>
  );
}

/** Periodically snapshot watchlist prices so we can diff on next visit. */
function WatchlistSnapshot() {
  useEffect(() => {
    const snap = () => snapshotWatchlist();
    const t = setTimeout(snap, 5000);
    const iv = setInterval(snap, 5 * 60 * 1000);
    window.addEventListener("beforeunload", snap);
    return () => {
      clearTimeout(t);
      clearInterval(iv);
      window.removeEventListener("beforeunload", snap);
    };
  }, []);
  return null;
}

function AppRuntime() {
  const { pathname } = useLocation();
  const route = pathname.replace(/\/+$/, "").toLowerCase();
  // Keep this review prototype outside account, progress, consent and portfolio effects.
  if (route === "/practice/company-in-context") {
    return <Suspense fallback={<main aria-busy="true" role="status">Loading the case study…</main>}><CompanyInContext /></Suspense>;
  }
  if (route === "/certificate/verify") return <AnimatedRoutes />;
  return <AuthProvider>
    <RouteScrollManager />
    <CrossTabPortfolioSync />
    <AnimatedRoutes />
    {route !== christmasSeason.path && <RoutePublisherNotes />}
    <MobileBottomNav />
    {christmasSeason.enabled && route !== christmasSeason.path && <ChristmasSnow />}
    {christmasSeason.enabled && route !== christmasSeason.path &&
      !/^\/(?:admin|auth|reset-password|newsletter\/(?:confirm|unsubscribe))(?:\/|$)/.test(route) && <ChristmasEntry />}
    <BackgroundMusic />
    <WatchlistSnapshot />
    <ConsentBanner />
    {!/^\/(?:admin|auth|reset-password|newsletter\/(?:confirm|unsubscribe)|whats-new)(?:\/|$)/.test(route) && <ReleaseNotices />}
    <CloudLearningProgressSync />
    <PortfolioLiveUpdates />
  </AuthProvider>;
}

// The data router supplies supported blockers for SPA links and history traversal.
// Existing route definitions and application providers retain their boundaries.
const appRouter = createBrowserRouter([{ path: "*", element: <AppRuntime />, errorElement: <RouteLoadError /> }]);
const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-center" richColors closeButton />
        <RouterProvider router={appRouter} />
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
