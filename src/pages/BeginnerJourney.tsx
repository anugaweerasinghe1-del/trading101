import { getRouteMetadataOverride } from "@/lib/routeMetadataOverrides";
import { RouteAnswer, RouteNextActions } from "@/components/RouteLead";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Compass, RotateCcw, ShieldCheck } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { MegaFooter } from "@/components/MegaFooter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPortfolio } from "@/lib/portfolio";
import { getAccountPortfolio, subscribeAccountPortfolio } from "@/lib/cloudPortfolio";
import { useAuth } from "@/hooks/useAuth";
import { loadArena } from "@/lib/practiceArena";
import { JOURNEY_EVENT, journeyStage, readJourney, saveJourney } from "@/lib/beginnerJourney";
import { COURSE_PROGRESS_EVENT, COURSE_PROGRESS_KEY, loadProgress } from "@/lib/courseProgress";
import { buildLearningOverview } from "@/lib/learningOverview";
import { useCourseCatalog } from "@/hooks/useCourseCatalog";
import { DAILY_PROGRESS_EVENT, DAILY_PROGRESS_KEY, hasPlayedToday } from "@/lib/dailyChallenge";
import type { Portfolio } from "@/lib/types";

const steps = [
  { title: "Understand", summary: "Learn what a practice trade actually does." },
  { title: "Practise", summary: "Place a virtual order yourself." },
  { title: "Portfolio", summary: "Read your real simulated transaction figures." },
  { title: "Reflect", summary: "Write down what changed and why." },
  { title: "Continue", summary: "Study the next concept and try Daily Practice." },
];
const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

const feeDisplay = (fee: number) => fee > 0 && money(fee) === money(0)
  ? "less than one cent (rounds to $0.00)"
  : money(fee);

function RecordedFeeCheck({ side, gross, total }: { side: "buy" | "sell"; gross: number; total: number }) {
  const [answer, setAnswer] = useState<"fee" | "price" | null>(null);
  const [checked, setChecked] = useState(false);
  const buying = side === "buy";
  const fee = Math.abs(total - gross);
  const sameDisplayedAmount = money(total) === money(gross);
  return (
    <div className="rounded-xl bg-muted/40 p-4 text-sm space-y-3">
      <p className="font-semibold">Quick check (optional)</p>
      <fieldset className="space-y-2">
        <legend className="mb-2">{sameDisplayedAmount
          ? `Both amounts round to ${money(gross)}. What changed the virtual cash before rounding?`
          : `Why did you ${buying ? "pay" : "receive"} ${money(total)} in virtual cash instead of ${money(gross)}?`}</legend>
        {([
          ["price", "The asset price changed after the order was recorded."],
          ["fee", buying ? "The simulator added a fee to the purchase." : "The simulator took a fee out of the sale proceeds."],
        ] as const).map(([value, label]) => (
          <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2">
            <input type="radio" name="recorded-fee-check" value={value} checked={answer === value}
              onChange={() => { setAnswer(value); setChecked(false); }} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <Button type="button" variant="outline" className="min-h-11" disabled={answer === null} onClick={() => setChecked(true)}>Check my answer</Button>
      {checked && <p role="status">{answer === "fee"
        ? `Correct. The fee (${feeDisplay(fee)}) ${buying ? "increased what you paid" : "reduced what you received"}${sameDisplayedAmount ? " before rounding" : ""}.`
        : sameDisplayedAmount
          ? "Try again. Look at the fee for this order, not a later market price."
          : "Try again. Compare the amount before fees with the cash recorded for this order, not a later market price."}</p>}
    </div>
  );
}

export default function BeginnerJourney() {
  const metadata = getRouteMetadataOverride("/start")!;
  const [progress, setProgress] = useState(readJourney);
  const { user } = useAuth();
  type PendingSave = { ownerId: string | null; patch: Parameters<typeof saveJourney>[0] };
  const [failedSave, setFailedSave] = useState<PendingSave | null>(null);
  const failedSaveRef = useRef<PendingSave | null>(null);
  const ownerRef = useRef<string | null>(user?.id ?? null);
  ownerRef.current = user?.id ?? null;
  const saveErrorRef = useRef<HTMLDivElement>(null);
  useEffect(() => { failedSaveRef.current = null; setFailedSave(null); }, [user?.id]);
  useEffect(() => {
    if (!failedSave || failedSave.ownerId !== ownerRef.current ||
        ("reflection" in failedSave.patch && !failedSave.patch.completedAt)) return;
    saveErrorRef.current?.focus({ preventScroll: true });
    saveErrorRef.current?.scrollIntoView({ block: "nearest" });
  }, [failedSave]);
  const [guestPortfolio, setGuestPortfolio] = useState<Portfolio>(getPortfolio);
  const account = useSyncExternalStore(
    subscribeAccountPortfolio,
    () => getAccountPortfolio(user?.id),
    () => null,
  );
  // Never substitute a potentially stale browser cache for a signed-in account.
  // Server-recorded trades are authoritative; guests still use browser storage.
  const portfolio = user ? (account?.portfolio ?? null) : guestPortfolio;
  const [answer, setAnswer] = useState("");
  const [reflection, setReflection] = useState(() => readJourney().reflection);
  const stage = journeyStage(progress);
  const stepRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (stage === 0) return;
    stepRef.current?.focus({ preventScroll: true });
    stepRef.current?.scrollIntoView({ block: "start" });
  }, [stage]);
  const { data: publishedCourses, tracks, isError: courseCatalogError, refetch: refreshCatalog } = useCourseCatalog();
  const [courseProgress, setCourseProgress] = useState(loadProgress);
  const courseOverview = buildLearningOverview(tracks, courseProgress, progress);
  const recentCourse = courseOverview.next;
  const newPublishedCourses = publishedCourses ?? [];
  // The optional warm-up does not change the five-stage beginner progress,
  // record an actual portfolio trade, or sync any Arena decision to Supabase.
  const arenaWarmup = loadArena();
  const beginnerWarmupCompleted = Boolean(arenaWarmup.completions["first-order"]);
  const beginnerWarmupInProgress = Boolean(arenaWarmup.active?.scenarioId === "first-order" &&
    !arenaWarmup.active.finishedAt && arenaWarmup.active.decisions.length > 0);

  useEffect(() => {
    const refresh = () => {
      const savedJourney = readJourney();
      setProgress(savedJourney);
      const pending = failedSaveRef.current;
      setReflection(pending?.ownerId === ownerRef.current && pending.patch.reflection !== undefined
        ? pending.patch.reflection : savedJourney.reflection);
      setGuestPortfolio(getPortfolio());
      setCourseProgress(loadProgress());
    };
    const onStorage = (event: StorageEvent) => {
      if (!event.key || [COURSE_PROGRESS_KEY, "tradehq:beginner-journey:v1", DAILY_PROGRESS_KEY].includes(event.key)) refresh();
    };
    window.addEventListener(JOURNEY_EVENT, refresh);
    window.addEventListener(COURSE_PROGRESS_EVENT, refresh);
    window.addEventListener(DAILY_PROGRESS_EVENT, refresh);
    window.addEventListener("tradehq:portfolio-updated", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(JOURNEY_EVENT, refresh);
      window.removeEventListener(COURSE_PROGRESS_EVENT, refresh);
      window.removeEventListener(DAILY_PROGRESS_EVENT, refresh);
      window.removeEventListener("tradehq:portfolio-updated", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const update = (patch: Parameters<typeof saveJourney>[0]) => {
    const next = saveJourney(patch);
    if (patch.reflection !== undefined) setReflection(next.reflection);
    if (JSON.stringify(readJourney()) !== JSON.stringify(next)) {
      const pending = { ownerId: ownerRef.current, patch };
      failedSaveRef.current = pending;
      setFailedSave(pending);
      return;
    }
    failedSaveRef.current = null;
    setFailedSave(null);
    setProgress(next);
  };
  const trade = portfolio?.trades.find(t => t.id === progress.tradeId);
  const gross = trade ? trade.quantity * trade.price : 0;
  const estimatedFee = trade ? Math.abs(trade.total - gross) : 0;
  const totalSteps = stage === 4 ? 5 : stage;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
        <link rel="canonical" href="https://www.thetradehq.com/start" />
      </Helmet>
      <Navigation />
      <main className="container max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-20 flex-1">
        <header className="mb-8">
          <p className="text-xs uppercase tracking-[0.18em] text-primary font-semibold">Start here · TradeHQ learning journey</p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight">{metadata.h1}</h1>
          <RouteAnswer metadata={metadata} />
          {stage === 0 ? <RouteNextActions metadata={metadata} /> : (
            <a href="#first-practice-lesson" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">
              {stage === 4 ? "Review your completed guide" : "Resume your current step"}
            </a>
          )}
        </header>
        <Card className="p-4 sm:p-6 mb-6">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-semibold">Your progress</h2>
            <span aria-live="polite" className="text-sm text-muted-foreground">{totalSteps} of 5 steps completed</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-3" role="list" aria-label="Learning journey progress">
            {steps.map((step, i) => (
              <div key={step.title} role="listitem">
                <div aria-hidden="true" className={`h-2 rounded-full ${i < totalSteps ? "bg-primary" : i === stage ? "bg-primary/40" : "bg-muted"}`} />
                <p className={`mt-2 text-[11px] sm:text-sm font-medium ${i === stage ? "text-primary" : "text-muted-foreground"}`}>{step.title}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">This guide saves your place in this browser when storage is available. Optional sign-in syncs completed learning steps when online. Your reflection stays in this browser.</p>
        </Card>

        <Card id="first-practice-lesson" ref={stepRef} tabIndex={-1} role="region" aria-label={`Step ${stage + 1} of 5: ${steps[stage].title}`} className="p-5 sm:p-8 space-y-5 scroll-mt-24 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <div className="flex items-center gap-2 text-primary text-sm font-semibold"><Compass className="h-4 w-4" /> Step {stage + 1} of 5 · {steps[stage].title}</div>
          {stage === 0 && <>
            <h2 className="text-2xl font-bold">Understand the displayed price and the fee.</h2>
            <p className="text-muted-foreground leading-relaxed">
              A quote is the price shown before an order. The execution price, also called the fill price, is the price recorded when the order succeeds.
              A share represents a unit of ownership in a company. Here, all shares and money are virtual.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Imagine buying two fictional Northstar shares at a displayed $50 each. Their value is $100.
              A fee is a cost added to a purchase or taken from a sale. This simulator uses a 0.1% model fee: ten cents on $100.
              If the fill is $50 per share, the cash used is $100.10. A displayed quote does not guarantee that fill or a profit.
            </p>
            <div className="rounded-xl bg-muted/50 p-4 text-sm space-y-1">
              <p>2 shares × $50 = <strong>$100.00</strong> before fees</p>
              <p>$100 × 0.001 = <strong>$0.10</strong> simulated fee</p>
              <p>Estimated cash used = <strong>$100.10</strong></p>
            </div>
            <p className="text-sm font-medium">Choose one answer, then continue. You can try again.</p>
            <div className="space-y-2">
              {[
                ["guaranteed", "The last displayed quote guarantees the final execution price."],
                ["different", "The execution price can differ; fees also change the cash used."],
                ["profit", "Buying a share guarantees a profit."],
              ].map(([value, label]) => (
                <button key={value} type="button" aria-pressed={answer === value}
                  onClick={() => setAnswer(value)}
                  className={`w-full text-left min-h-12 rounded-xl border px-4 py-3 text-sm transition ${answer === value ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                  {label}
                </button>
              ))}
            </div>
            {answer && answer !== "different" && <p role="status" className="text-sm text-amber-500">Try again. The quote is the price you see first. The recorded fill can differ, and the fee changes the cash used. A purchase does not guarantee a profit.</p>}
            {answer === "different" && <p role="status" className="text-sm text-primary">Correct. Check the recorded price and fee to understand the cash used.</p>}
            <a className="text-sm text-primary underline" href="https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders" target="_blank" rel="noopener noreferrer">Source: U.S. SEC Investor.gov — Types of Orders</a>
            <Button className="min-h-11" disabled={answer !== "different"} onClick={() => update({ lessonCompleted: true })}>Continue to practice <ArrowRight className="ml-2 h-4 w-4" /></Button>
          </>}
          {stage === 1 && <>
            <h2 className="text-2xl font-bold">Place one virtual order yourself.</h2>
            <p className="text-muted-foreground leading-relaxed">
              Open the simulator to choose and record a virtual order. Apple is selected as an example; AAPL is its short market label.
              A buy uses virtual cash to add a holding: an asset you keep in your practice portfolio. You choose whether to trade and how many units to use.
              This example is educational, <strong>not a recommendation</strong>. You can choose another asset.
            </p>
            <p className="text-sm text-muted-foreground">The $50 Northstar figures were a worked example. The simulator uses the selected asset's current practice price.</p>
            <Button asChild className="min-h-11"><Link to="/trade?journey=1">Open guided practice terminal <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            <p className="text-sm text-muted-foreground">Enter a quantity, check the price, fee and estimated cash used, then decide whether to press Buy. A successful order will offer a link back here to review it.</p>
            <p className="text-xs text-muted-foreground">You can leave and return to /start at any time. Your saved step will still be here.</p>
            {portfolio && portfolio.trades.length > 0 && <section aria-label="Recover your recorded practice order" className="rounded-xl border border-primary/30 p-4 space-y-3">
              <p className="text-sm text-muted-foreground">An order is already recorded in this portfolio. If its link to this guide was not saved, you can review it without placing another order.</p>
              <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => update({ tradeId: portfolio.trades[0].id })}>
                Review my recorded {portfolio.trades[0].symbol} order
              </Button>
            </section>}
            <section aria-label="Optional fictional warm-up before your first virtual trade" className="rounded-2xl border border-primary/30 bg-primary/[0.045] p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden />
                Optional warm-up · About 3–5 minutes
              </div>
              <h3 className="text-lg font-semibold tracking-tight">Want to try a fictional decision first?</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                The Arena uses a separate $10,000 fictional exercise balance. Try five decisions about cash, holdings and fees, then return to this guide.
                Your main simulator portfolio starts with $100,000 in virtual cash.
              </p>
              {beginnerWarmupCompleted && <p className="text-xs font-medium text-primary" role="status">
                You've completed this fictional warm-up in this browser. You can revisit it, or continue straight to the terminal.
              </p>}
              {!beginnerWarmupCompleted && beginnerWarmupInProgress && <p className="text-xs font-medium text-primary" role="status">
                Your unfinished fictional warm-up is saved on this device. Resume whenever you're ready.
              </p>}
              <Button asChild variant="outline">
                <Link to="/practice?from=start&scenario=first-order">
                  {beginnerWarmupInProgress ? "Resume fictional warm-up" : beginnerWarmupCompleted ? "Review fictional practice" : "Try fictional practice first"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <p className="text-xs text-muted-foreground">You may skip this warm-up entirely. It doesn't add a sixth requirement or count as a trade.</p>
            </section>
          </>}
          {stage === 2 && <>
            <h2 className="text-2xl font-bold">Where did your virtual money go?</h2>
            <p className="text-muted-foreground">Your portfolio is the record of your virtual cash and holdings. Cash is unspent money. A holding is an asset you bought and still own in the simulator.</p>
            {portfolio ? <div className="grid sm:grid-cols-2 gap-3">
              {[
                ["Cash remaining", money(portfolio.cash)],
                ["Current holding value", money(portfolio.totalValue - portfolio.cash)],
                ["Portfolio total", money(portfolio.totalValue)],
                ["Different assets held", String(portfolio.positions.length)],
                ["Orders recorded", String(portfolio.trades.length)],
              ].map(([label, value]) => <div key={label} className="p-4 bg-muted/40 rounded-xl"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-bold text-xl tabular-nums">{value}</p></div>)}
            </div> : <p role="status" className="rounded-xl border border-border p-4 text-sm text-muted-foreground">
              {account?.error ? "Your verified account portfolio is unavailable. Open Portfolio to retry before completing this step." : "Restoring your signed-in practice portfolio. Your progress will resume when the recorded trade is available."}
            </p>}
            {portfolio && <p className="rounded-xl bg-muted/40 p-4 text-sm">
              Cash {money(portfolio.cash)} + current holding value {money(portfolio.totalValue - portfolio.cash)} = portfolio total {money(portfolio.totalValue)}.
              {" "}{portfolio.positions.length > 0
                ? "Holdings still contribute to your total after their purchase uses cash. Their value can change with practice prices."
                : "You currently hold no assets. This portfolio total is the virtual cash shown."}
            </p>}
            {trade ? <div className="rounded-xl border border-border p-4 text-sm space-y-2">
              <p><strong>Recorded {trade.type}:</strong> {trade.quantity} {trade.symbol} × {money(trade.price)} = {money(gross)} before fees.</p>
              <p>Calculated fee: {feeDisplay(estimatedFee)}. Cash {trade.type === "buy" ? "used" : "received"} for this recorded order: {money(trade.total)}.</p>
              <p className="text-muted-foreground">A sale turns a holding into virtual cash after another model fee. Keeping a holding can change your total value without changing your cash.</p>
            </div> : portfolio ? <div role="status" className="rounded-xl border border-amber-500/40 p-4 text-sm space-y-3">
              <p>The order saved for this guide is not available in the current portfolio. Open Portfolio to check its records.</p>
              {portfolio.trades[0] && <Button variant="outline" className="h-auto min-h-11 whitespace-normal text-left" onClick={() => {
                update({ tradeId: portfolio.trades[0].id });
                requestAnimationFrame(() => stepRef.current?.focus({ preventScroll: true }));
              }}>
                Review my recorded {portfolio.trades[0].symbol} order instead
              </Button>}
              {!portfolio.trades.length && <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal">
                <Link to="/trade?journey=1">Choose a new virtual order to review</Link>
              </Button>}
              {user && <p>If you started as a guest, you can use the account menu to sign out and return here to your browser-held guest order. Your account restores its own recorded trades.</p>}
            </div> : null}
            {trade && Number.isFinite(trade.total) && Number.isFinite(gross)
              && ((trade.type === "buy" && trade.total > gross) || (trade.type === "sell" && trade.total < gross)) && (
              <RecordedFeeCheck key={trade.id} side={trade.type} gross={gross} total={trade.total} />
            )}
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" asChild><Link to="/portfolio">Open full portfolio</Link></Button>
              <Button className="h-auto min-h-11 whitespace-normal" disabled={!trade} onClick={() => update({ portfolioExplained: true })}>I have reviewed cash, holding and fee <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </div>
          </>}
          {stage === 3 && <>
            <h2 className="text-2xl font-bold">Write one thing you learned.</h2>
            <p className="text-muted-foreground">Write down what you expected from your virtual order, what the recorded price and fee showed, and one thing you'd check before the next exercise.</p>
            <label htmlFor="journey-reflection" className="text-sm font-medium">Your private learning reflection</label>
            <p id="journey-reflection-help" className="text-sm text-muted-foreground">Write at least 15 characters. For example, explain what the fee changed and what you would check next. Your draft saves as you type.</p>
            <textarea id="journey-reflection" aria-describedby="journey-reflection-help journey-reflection-count" value={reflection} maxLength={1200} rows={5}
              onChange={e => { setReflection(e.target.value); update({ reflection: e.target.value }); }}
              placeholder="I expected ... I noticed ... Next time I will check ..."
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            <p className="text-xs text-muted-foreground">New reflection text stays in this browser. If you're signed in, your completed steps can sync privately across devices.</p>
            <p id="journey-reflection-count" role="status" className="text-xs text-muted-foreground">
              {reflection.trim().length < 15 ? `${15 - reflection.trim().length} more characters needed to complete this step.` : "Your reflection is ready. Complete the guide when you are satisfied with it."}
            </p>
            <Button className="min-h-11" disabled={reflection.trim().length < 15} onClick={() => update({ reflection: reflection.trim(), completedAt: new Date().toISOString() })}>
              Complete my first journey <CheckCircle2 className="ml-2 w-4 h-4" />
            </Button>
          </>}
          {stage === 4 && <>
            <h2 className="text-2xl font-bold">You've completed your first learning journey.</h2>
            <p className="text-muted-foreground">This finishes the five-step guide. You practised reading a price and fee, recording a virtual order, reviewing cash and holdings, and reflecting on the result. Choose another lesson when you are ready. Finishing one practice trade doesn't establish real-world readiness.</p>
            <section aria-label="Your recommended next step" className="rounded-2xl border border-primary/40 bg-primary/5 p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Your next step</p>
              <h3 className="text-xl font-semibold">{recentCourse ? "Continue learning" : "Keep practising what you've learned"}</h3>
              <p className="text-sm text-muted-foreground">
                {recentCourse ? `Your next lesson is ${recentCourse.title}. Return here whenever you need a reminder of your first trade.` : "You've finished the currently available lessons. Keep improving through practice and review, without repeating completed courses."}
              </p>
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link to={recentCourse?.href ?? "/daily"}>
                  {recentCourse ? "Continue to my next lesson" : "Open Daily Practice"} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <details className="pt-2 text-sm text-muted-foreground">
                <summary className="cursor-pointer min-h-10 py-2 font-medium text-foreground">Other activities (optional)</summary>
                <nav aria-label="Other learning activities" className="mt-2 flex flex-wrap gap-4">
                  <Link className="underline underline-offset-4" to="/daily">Daily Practice</Link>
                  <Link className="underline underline-offset-4" to="/practice">Practice Arena</Link>
                  <Link className="underline underline-offset-4" to="/portfolio">Review my portfolio</Link>
                  <Link className="underline underline-offset-4" to="/achievements">View Trophy Cabinet</Link>
                </nav>
              </details>
            </section>
          </>}
          {failedSave && failedSave.ownerId === (user?.id ?? null) && <div ref={saveErrorRef} tabIndex={-1} role="alert" className="rounded-xl border border-amber-500/40 p-4 text-sm space-y-3">
            <p>Your latest step could not be saved in this browser. Your entry is still here. Retry when browser storage is available.</p>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => {
              if (failedSave.ownerId === ownerRef.current) update(failedSave.patch);
            }}>Retry saving this step</Button>
          </div>}
        </Card>
        {stage === 0 && (
          <section aria-label="Optional Daily Practice" className="mb-6 rounded-2xl border border-primary/40 bg-primary/5 p-5 sm:p-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Optional: Daily Practice</p>
            <h2 className="text-xl font-semibold">Try a short trading scenario</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The daily exercise is a general scenario for everyone, not a personalized test of courses you've completed.
              You can try it after the quote-and-fee lesson.
              You can continue learning as much as you like today.
            </p>
            {hasPlayedToday() ? (
              <p role="status" className="text-sm text-primary font-medium">You've already completed Daily Practice today. Your next step is the quote-and-fee lesson.</p>
            ) : (
              <Button asChild size="lg"><Link to="/daily">Try today's Daily Practice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            )}
            <p className="text-xs text-muted-foreground">Daily Practice is optional. You can continue directly to the quote-and-fee lesson.</p>
          </section>
        )}

        <details className="mt-6 rounded-2xl border border-border bg-card/80 p-4 sm:p-5">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-foreground">Courses added to your journey (optional)</summary>
        <section className="mt-3 p-2 sm:p-3" aria-label="Optional courses in your journey">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-semibold text-lg flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> Courses added to your journey</h2>
              <p className="mt-1 text-sm text-muted-foreground max-w-2xl">Extra courses are optional. Open a published course to see its lessons, or resume one you already started. Your earlier lesson completions stay saved.</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => void refreshCatalog()}>Refresh course list</Button>
          </div>
          {courseCatalogError && <p role="status" className="mt-3 text-sm text-amber-600">New courses could not be loaded. The existing courses are still available. Try Refresh course list again.</p>}
          {newPublishedCourses.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-3 mt-4">
              {newPublishedCourses.map(course => {
                const lessonsDone = course.lessons.filter(lesson => courseProgress.tracks[course.slug]?.lessons[lesson.slug]?.status === "completed").length;
                const inProgress = course.lessons.find(lesson => courseProgress.tracks[course.slug]?.lessons[lesson.slug]?.status === "in-progress");
                return (
                  <Link key={course.slug} to={inProgress ? `/courses/${course.slug}/${inProgress.slug}` : `/courses/${course.slug}`} className="rounded-xl border border-border p-4 hover:border-primary/60 transition-colors">
                    <strong className="block text-sm">{course.title}</strong>
                    <p className="mt-1 text-xs text-muted-foreground">{lessonsDone}/{course.lessons.length} lessons complete · {inProgress ? "Resume current lesson" : "Explore course"} </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm text-primary font-semibold">Continue learning <ArrowRight className="w-4 h-4" /></span>
                  </Link>
                );
              })}
            </div>
          ) : !courseCatalogError ? <p className="mt-4 text-sm text-muted-foreground">There are no extra course additions to show yet. Your existing courses and progress remain available.</p> : null}
        </section>
        </details>
        <p className="mt-6 text-xs text-muted-foreground flex gap-2 items-center"><ShieldCheck className="h-4 w-4" /> TradeHQ is educational simulation software. No investment returns or market execution are promised.</p>
      </main>
      <MegaFooter />
    </div>
  );
}
