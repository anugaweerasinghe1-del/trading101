import { getRouteMetadataOverride } from "@/lib/routeMetadataOverrides";
import { RouteAnswer } from "@/components/RouteLead";
import { CourseBrand } from "@/components/brand/CourseBrand";
import { Link } from "react-router-dom";
import { useRef } from "react";
import { Helmet } from "react-helmet-async";
import { Navigation } from "@/components/Navigation";
import { MegaFooter } from "@/components/MegaFooter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Users,
  Clock,
  Sparkles,
  Target,
  Award,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { useCourseCatalog } from "@/hooks/useCourseCatalog";
import { useCourseProgress } from "@/hooks/useCourseProgress";
import { trackCompletionPct } from "@/lib/courseProgress";
import { journeyStage, readJourney } from "@/lib/beginnerJourney";
import { chooseCourseContinuation } from "@/lib/learnerResume";
import { buildLearningOverview } from "@/lib/learningOverview";
import { EducationalDisclaimer } from "@/components/EducationalDisclaimer";
import { AIAnswerBlock } from "@/components/seo/AIAnswerBlock";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

const DOMAIN = "https://www.thetradehq.com";

const LEARNING_OUTCOMES = [
  "Explain options-chain fields and calculate hypothetical defined-risk spread payoffs",
  "Explain futures margin, contango and backwardation using contract worksheets",
  "Identify economic releases and describe limits of interpreting market reactions",
  "Examine cognitive biases through fictional decision records without diagnosing individuals",
  "Compare hypothetical sizing assumptions and optional review records",
];

const WHY_TRUST = [
  {
    icon: ShieldCheck,
    title: "Educational only — no financial advice",
    body: "TradeHQ is not a brokerage. Every lesson explicitly notes that scenarios are illustrative and that past simulated performance does not predict future real-world returns.",
  },
  {
    icon: FileText,
    title: "Sources and limitations",
    body: "Each authored lesson has a source list. Sources support specified definitions and examples, not claims about returns. Always check a source date for time-sensitive financial rules.",
  },
  {
    icon: Users,
    title: "Publisher and review process",
    body: "TradeHQ identifies its creator and maintains course material for educational purposes. AI-assisted additions require an owner publication review; this does not imply an independent financial-professional endorsement.",
  },
  {
    icon: Award,
    title: "Practice, not preaching",
    body: "Use $100,000 virtual cash to practise supported spot instruments and general trading habits. Options and futures contract mechanics are taught through worked examples; TradeHQ does not execute derivatives contracts.",
  },
];

const HOW_IT_WORKS = [
  { step: "1", title: "Pick a track", body: "Choose the topic that matches your level. For the first order and fees explanation, use Start Here; then choose a course based on interest." },
  { step: "2", title: "Read the lesson", body: "Check each lesson’s reading-time estimate. Read the worked examples, assumptions and linked sources at your own pace." },
  { step: "3", title: "Take the quiz", body: "A 4–6 question knowledge check. Explanations for every answer — you learn from mistakes." },
  { step: "4", title: "Work through an example", body: "Practise supported spot trades with virtual cash. For options and futures, calculate hypothetical contract payoffs and margin changes in a worksheet." },
  { step: "5", title: "Earn the badge", body: "Complete every lesson in a track to record a learning badge. Guest completion is browser-held; signed-in progress synchronizes privately and is not a professional credential." },
];

const FAQ = [
  {
    q: "Are the TradeHQ courses really free?",
    a: "Yes. Every lesson, quiz, badge and the $100,000 practice account are currently free, with no signup and no credit card. TradeHQ is an educational simulator and does not sell trading services or investment products.",
  },
  {
    q: "Is this financial advice?",
    a: "No. TradeHQ is educational only. Nothing on the site is financial, investment, legal or tax advice. Scenarios are illustrative and simulated. Speak with a licensed advisor before making real-money decisions.",
  },
  {
    q: "Do I need prior trading experience?",
    a: "No. If you're completely new to trading, Start Here explains order mechanics first with no real money or required order. Then choose a beginner-level track. Options and futures are specialized topics, not the recommended first step.",
  },
  {
    q: "How long does a track take?",
    a: "Lesson counts vary by track. Each course card lists its syllabus and estimated reading time; allow additional time for quizzes and worksheet exercises. Guest progress stays on the browser. Signed-in progress can also resume across devices when online.",
  },
  {
    q: "What do I get for completing a track?",
    a: "A completion badge records your learning progress. Lessons and quizzes help you explain concepts, but completion does not certify trading competence. Options and futures exercises are conceptual; simulator execution is limited to supported spot instruments.",
  },
  {
    q: "Where does the content come from?",
    a: "Courses are maintained by TradeHQ creator Anuga Weerasinghe. New AI-assisted courses require editorial review before publication and show their reviewer and review date on lesson pages. Every lesson lists its sources.",
  },
  {
    q: "Will you cover crypto, forex or DeFi in depth?",
    a: "The published catalog includes a cryptocurrency price-feed and portfolio-valuation track. Other lessons reference forex and macro. Check the current syllabus for each track's scope; future topics are not guaranteed.",
  },
];

export default function Courses() {
  const { tracks: courseTracks, isError: catalogError, isFetching: catalogFetching, refetch: retryCatalog } = useCourseCatalog();
  const courseHeading = useRef<HTMLHeadingElement>(null);
  const handleCatalogRetry = async () => {
    const result = await retryCatalog();
    if (!result.isError) courseHeading.current?.focus({ preventScroll: true });
  };
  const lessonCount = courseTracks.reduce((total, track) => total + track.lessons.length, 0);
  const progress = useCourseProgress();
  const journey = readJourney();
  const stage = journeyStage(journey);
  const resume = chooseCourseContinuation(courseTracks, progress, journey)
    ?? (stage === 4 ? buildLearningOverview(courseTracks, progress, journey).next : null);

  const metadata = getRouteMetadataOverride("/courses")!;
  const title = metadata.title;
  const description = metadata.description;
  const firstPractice = !resume && stage !== 4 ? metadata.links?.[0] : undefined;
  const primaryAction = "inline-flex min-h-11 items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-black font-semibold hover:bg-emerald-400 transition";
  const secondaryAction = "inline-flex min-h-11 items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-foreground hover:border-emerald-500/40 transition";

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courseTracks.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${DOMAIN}/courses/${t.slug}`,
      name: t.title,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const courseListSchema = courseTracks.map((t) => ({
    "@context": "https://schema.org",
    "@type": "Course",
    name: t.title,
    description: t.description,
    provider: { "@type": "Organization", name: "TradeHQ", url: DOMAIN },
    inLanguage: "en",
    isAccessibleForFree: true,
    educationalLevel: t.level,
    url: `${DOMAIN}/courses/${t.slug}`,
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: `Estimated reading: ${t.lessons.reduce((minutes, lesson) => minutes + lesson.readingMinutes, 0)} minutes; quizzes and worksheet exercises take additional time.`,
    },
    author: t.editorial ? { "@type": "Organization", name: "TradeHQ" } : { "@type": "Person", name: "Anuga Weerasinghe" },
  }));

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${DOMAIN}/courses`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${DOMAIN}/courses`} />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        {courseListSchema.map((s, i) => (
          <script key={i} type="application/ld+json">{JSON.stringify(s)}</script>
        ))}
      </Helmet>

      <div className="course-catalog min-h-screen bg-background flex flex-col">
        <Navigation />

        {/* atmospheric backdrop */}
        <div
          aria-hidden
          className="fixed inset-0 pointer-events-none -z-0 opacity-60"
          style={{
            background:
              "radial-gradient(900px 600px at 10% -10%, hsl(168 100% 50% / 0.10), transparent 60%), radial-gradient(700px 500px at 90% 10%, hsl(280 60% 55% / 0.07), transparent 60%)",
          }}
        />

        <main className="relative flex-1 container mx-auto px-4 pt-28 pb-20 max-w-6xl">
          <Breadcrumbs items={[{ label: "Learning", href: "/learn" }, { label: "Courses" }]} />

          {/* Hero */}
          <header className="my-10 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-xs uppercase tracking-widest text-emerald-400 mb-5">
              <GraduationCap className="h-3 w-3" /> Structured TradeHQ Courses
            </div>
            <h1 className="course-catalog-title text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-white via-emerald-200 to-emerald-400 bg-clip-text text-transparent leading-[1.05]">
              {metadata.h1}
            </h1>
            <RouteAnswer metadata={metadata} centered />
            <p className="mt-4 text-sm text-muted-foreground max-w-2xl mx-auto italic">
              Educational simulation only — not financial, investment, legal or tax advice.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {firstPractice && (
                <nav data-route-next-actions aria-label="Next learning steps">
                  <Link to={firstPractice.href} className={primaryAction}>
                    {stage > 0 ? "Continue your Beginner Journey" : firstPractice.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </nav>
              )}
              {resume && stage !== 4 && (
                <Link to="/start" className={secondaryAction}>
                  Start Here <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}
              <a href="#tracks" className={firstPractice || resume ? secondaryAction : primaryAction}>
                Browse the courses <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link to="/learn" className={secondaryAction}>
                Or explore the full Learn hub
              </Link>
            </div>
          </header>

          {resume && (
            <Card className="p-5 mb-10 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between gap-4 flex-wrap">
              <div className="text-sm">
                <div className="text-emerald-400 uppercase text-[10px] tracking-widest mb-1">
                  {resume.inProgress ? "Continue where you left off" : "Recommended next lesson"}
                </div>
                <div className="text-foreground font-medium">
                  {resume.trackTitle} · {resume.title}
                </div>
              </div>
              <Link to={resume.href} className={primaryAction}>
                {resume.inProgress ? "Resume lesson" : "Take next lesson"} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Card>
          )}

          <AIAnswerBlock
            className="mb-12"
            question="Are TradeHQ's free trading courses any good?"
            answer={"TradeHQ offers " + courseTracks.length + " structured course tracks with " + lessonCount + " lessons, quizzes, cited sources and completion badges. AI-assisted additions receive an editorial review before publication. The free $100,000 virtual account supports spot instruments; derivatives exercises are conceptual."}
          />

          {/* What you'll learn */}
          <section className="mb-14" aria-labelledby="outcomes">
            <h2 id="outcomes" className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
              <Target className="w-6 h-6 text-emerald-400" /> What you will actually be able to do
            </h2>
            <div className="grid md:grid-cols-2 gap-3">
              {LEARNING_OUTCOMES.map((o) => (
                <div
                  key={o}
                  className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/10"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground/85 leading-relaxed">{o}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Tracks */}
          <Card className="mb-8 grid items-center gap-5 border-emerald-500/30 bg-emerald-500/5 p-5 sm:grid-cols-[1fr_13rem] sm:p-6">
            <section aria-labelledby="first-course-certificate-title">
              <h2 id="first-course-certificate-title" className="text-xl font-semibold">First Course Certificate</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Sign in, choose one TradeHQ Foundations course and score at least 4/5 on each of its required checkpoints.
                Then claim your free PDF certificate. A regular course badge is separate; neither is a professional credential.
              </p>
              <Link to="/achievements#course-certificates" className={secondaryAction + " mt-4"}>
                Browse Foundations courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>
            <figure aria-label="Sample certificate preview" className="m-0 rounded-lg border border-emerald-500/40 bg-background px-4 py-4 text-center">
              <figcaption className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Sample</figcaption>
              <Award className="mx-auto my-2 h-7 w-7 text-emerald-400" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">TradeHQ Foundations</p>
              <p className="mt-1 text-sm font-semibold">First Course Certificate</p>
            </figure>
          </Card>

          <section id="tracks" className="mb-16">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <h2 ref={courseHeading} tabIndex={-1} className="text-2xl md:text-3xl font-bold flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-emerald-400" /> Course tracks
              </h2>
              <span className="text-xs text-muted-foreground">
                {lessonCount} lessons · Free access
              </span>
            </div>

            {catalogError && <div role="status" className="mb-6 rounded-xl border border-border bg-card/70 p-4 text-sm">
              <p>The full course list could not be loaded. You can use the courses shown below or retry.</p>
              <button type="button" disabled={catalogFetching} onClick={() => void handleCatalogRetry()}
                className="mt-2 min-h-11 font-medium text-primary underline underline-offset-4 disabled:opacity-60">
                {catalogFetching ? "Loading courses…" : "Retry loading courses"}
              </button>
            </div>}

            <div className="grid md:grid-cols-2 gap-6">
              {courseTracks.map((track) => {
                const pct = trackCompletionPct(track.slug, track.lessons.length, progress, track.lessons.map(lesson => lesson.slug));
                return (
                  <Card
                    key={track.slug}
                    className="overflow-hidden bg-white/[0.02] border border-white/10 hover:border-emerald-500/40 transition-colors group"
                  >
                    <Link to={`/courses/${track.slug}`}>
                      <div className="aspect-[16/9] overflow-hidden bg-black relative">
                        <CourseBrand />
                        <img
                          src={track.hero}
                          alt={`${track.title} — TradeHQ course cover`}
                          width={1200}
                          height={675}
                          loading="lazy"
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                        />
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="text-[10px] uppercase tracking-widest">
                            {track.level}
                          </Badge>
                          <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Est. {track.lessons.reduce((minutes, lesson) => minutes + lesson.readingMinutes, 0)} min reading
                          </span>
                        </div>
                        <h3 className="text-xl font-semibold mb-1 group-hover:text-emerald-300 [.light_&]:group-hover:text-emerald-800 transition-colors">
                          {track.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                          {track.description || track.tagline}
                        </p>
                        {(track.slug === "options-trading-fundamentals" || track.slug === "futures-and-derivatives") && (
                          <p className="text-xs font-medium text-amber-300 [.light_&]:text-amber-800 mb-4" role="note">
                            Intermediate theory only: these contracts cannot be traded in the TradeHQ simulator.
                            If you are new, start with basic spot-market order practice first.
                          </p>
                        )}

                        <div className="mb-4">
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                            Syllabus
                          </p>
                          <ul className="space-y-1">
                            {track.lessons.slice(0, 3).map((l) => (
                              <li key={l.slug} className="text-xs text-foreground/70 flex items-start gap-1.5">
                                <span className="text-emerald-400/60">›</span> {l.title}
                              </li>
                            ))}
                            {track.lessons.length > 3 && (
                              <li className="text-xs text-muted-foreground italic">
                                + {track.lessons.length - 3} more lessons
                              </li>
                            )}
                          </ul>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            {pct}% complete
                          </span>
                          <span className="text-emerald-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                            {pct === 100 ? "Review course" : pct > 0 ? "Continue course" : "Explore course"} <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <div className="mt-3 h-1 rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </Link>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* How it works */}
          <section className="mb-16" aria-labelledby="how-it-works">
            <h2 id="how-it-works" className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-emerald-400" /> How the courses work
            </h2>
            <div className="grid md:grid-cols-5 gap-3">
              {HOW_IT_WORKS.map((s) => (
                <Card key={s.step} className="p-5 bg-white/[0.02] border border-white/10">
                  <div className="text-emerald-400 font-bold text-xl mb-2">{s.step}</div>
                  <h3 className="text-sm font-semibold mb-1.5">{s.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.body}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Why trust */}
          <section className="mb-16" aria-labelledby="why-trust">
            <h2 id="why-trust" className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400" /> Why you can trust this content
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {WHY_TRUST.map((t) => {
                const Icon = t.icon;
                return (
                  <Card
                    key={t.title}
                    className="p-5 bg-white/[0.02] border border-white/10 flex gap-4"
                  >
                    <Icon className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold mb-1.5">{t.title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{t.body}</p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Author */}
          <section className="mb-16" aria-labelledby="author">
            <Card className="p-6 md:p-8 bg-white/[0.02] border border-white/10">
              <h2 id="author" className="text-xl font-bold mb-3">
                About the author
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                TradeHQ course material is maintained by{" "}
                <Link to="/about" className="text-emerald-400 underline underline-offset-2">
                  Anuga Weerasinghe
                </Link>
                , the creator of TradeHQ. TradeHQ is a free educational simulator built for
                self-directed learners — especially students in emerging markets — who want to
                explore market concepts through hypothetical examples.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                AI-assisted additions identify their preparation and owner publication review on their lesson pages.
                This review does not imply independent financial-professional verification. Lessons link their
                public sources for the scope described. If you spot an error, please <Link to="/contact" className="text-emerald-400 underline underline-offset-2">contact us</Link> — reported corrections are reviewed before publication.
              </p>
            </Card>
          </section>

          {/* Risk warning — critical for AdSense YMYL */}
          <section className="mb-16" aria-labelledby="risk">
            <Card className="p-6 border-amber-500/30 bg-amber-500/[0.03]">
              <h2 id="risk" className="text-lg font-bold mb-3 flex items-center gap-2 text-amber-300 [.light_&]:text-amber-800">
                <AlertTriangle className="w-5 h-5" /> Important risk information
              </h2>
              <div className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                <p>
                  Trading real financial instruments involves substantial risk of loss and is not
                  suitable for every investor.
                  Nothing on TradeHQ constitutes a recommendation to buy or sell any security.
                </p>
                <p>
                  Simulated results shown in these courses do not represent real trading. They do
                  not account for real-world slippage, spreads, commissions, taxes, funding costs,
                  gap risk, or the emotional impact of trading with real money. Past simulated
                  performance is not a reliable indicator of future real-world results.
                </p>
                <p>
                  Before making any real investment decision, consult a licensed financial
                  professional in your jurisdiction.
                </p>
              </div>
            </Card>
          </section>

          {/* FAQ */}
          <section className="mb-16" aria-labelledby="faq">
            <h2 id="faq" className="text-2xl md:text-3xl font-bold mb-6">
              Frequently asked questions
            </h2>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details
                  key={f.q}
                  className="group p-5 rounded-xl bg-white/[0.02] border border-white/10 open:border-emerald-500/30 transition-colors"
                >
                  <summary className="cursor-pointer font-semibold text-foreground/90 flex items-start justify-between gap-4">
                    <span>{f.q}</span>
                    <span className="text-emerald-400 shrink-0 group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <EducationalDisclaimer variant="footer" className="mb-12" />
        </main>

        <MegaFooter />
      </div>
    </>
  );
}
