import { CourseBrand } from "@/components/brand/CourseBrand";
import NotFound from "./NotFound";
import { Link, useParams, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Navigation } from "@/components/Navigation";
import { MegaFooter } from "@/components/MegaFooter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Clock, Award } from "lucide-react";
import type { CourseTrack as Track } from "@/lib/coursesData";
import { useCourseDocument } from "@/hooks/useCourseCatalog";
import { useCourseProgress } from "@/hooks/useCourseProgress";
import { getTrackProgress, trackCompletionPct } from "@/lib/courseProgress";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { EducationalDisclaimer } from "@/components/EducationalDisclaimer";
import { COURSE_SOCIAL_IMAGE, courseMetaDescription, coursePageTitle, coursePracticeScope, hasIntegratedCourseOverview } from "@/lib/courseOverviewPresentation";

const DOMAIN = "https://www.thetradehq.com";

export default function CourseTrack() {
  const { trackSlug } = useParams<{ trackSlug: string }>();
  const { track, isPending, isError, refetch } = useCourseDocument(trackSlug);
  if (!track && isPending) return <main className="container pt-28 pb-16" aria-live="polite">Loading course…</main>;
  if (!track && isError) return <main className="container pt-28 pb-16"><p>Could not load courses.</p><button onClick={() => void refetch()}>Retry</button></main>;
  if (!track) return <NotFound />;
  return <CourseTrackContent track={track} />;
}

function CourseTrackContent({ track }: { track: Track }) {

  const url = `${DOMAIN}/courses/${track.slug}`;
  const path = `/courses/${track.slug}`;
  const integratedOverview = hasIntegratedCourseOverview(path);
  const title = coursePageTitle(track);
  const description = courseMetaDescription(track);

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: track.title,
    description: track.description,
    provider: {
      "@type": "Organization",
      name: "TradeHQ",
      sameAs: DOMAIN,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: `PT${track.lessons.reduce((s, l) => s + l.readingMinutes, 0)}M`,
    },
    inLanguage: "en",
    url,
  };
  const snapshot = useCourseProgress();
  const progress = getTrackProgress(track.slug, snapshot);
  const pct = trackCompletionPct(track.slug, track.lessons.length, snapshot, track.lessons.map(lesson => lesson.slug));

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={integratedOverview ? track.hero : COURSE_SOCIAL_IMAGE} />
        {!integratedOverview && <meta property="og:type" content="website" />}
        {!integratedOverview && <meta name="twitter:card" content="summary_large_image" />}
        {!integratedOverview && <meta name="twitter:title" content={title} />}
        {!integratedOverview && <meta name="twitter:description" content={description} />}
        {!integratedOverview && <meta name="twitter:image" content={COURSE_SOCIAL_IMAGE} />}
        <script type="application/ld+json">{JSON.stringify(courseSchema)}</script>
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <main data-publisher-notes={integratedOverview ? path : undefined} className="flex-1 container mx-auto px-4 pt-24 pb-20 max-w-4xl">
          <Breadcrumbs
            className="mb-6"
            items={[
              { label: "Home", href: "/" },
              { label: "Courses", href: "/courses" },
              { label: track.title },
            ]}
          />

          <div className="rounded-3xl overflow-hidden mb-8 bg-black relative flex items-end min-h-56 md:min-h-96">
            <CourseBrand />
            <img src={track.hero} alt={`${track.title} — cover`} width={1200} height={525} className="absolute inset-0 w-full h-full object-cover opacity-70" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
            <div className="relative w-full p-6 md:p-8">
              <Badge variant="outline" className="mb-3">{track.level}</Badge>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-2">{track.title}</h1>
              <p className="text-lg text-muted-foreground max-w-2xl">{track.tagline}</p>
            </div>
          </div>

          {(track.slug === "options-trading-fundamentals" || track.slug === "futures-and-derivatives") && (
            <aside role="note" className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm leading-relaxed text-foreground">
              <strong className="block mb-1">What you can actually practise</strong>
              Options and futures examples in this course are calculations and worksheets, not executable simulator contracts. The TradeHQ desk handles supported spot-style virtual instruments only; it does not provide option chains, futures margin, contract settlement or derivatives orders.
            </aside>
          )}

          {integratedOverview && <div className="mb-8 space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>Includes {track.lessons.length} lessons, quizzes, sources, and a completion badge. {coursePracticeScope(track.slug)}</p>
            <p>Published by TradeHQ, created by Anuga Weerasinghe. <Link to="/about" className="underline">Publisher background and editorial approach</Link>. No independent professional review is claimed; any recorded source-check scope appears on the page.</p>
          </div>}

          <Card className="p-5 mb-6 bg-white/[0.02] border-white/10">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-muted-foreground">Your progress</span>
              <span className="font-semibold text-emerald-400 [.light_&]:text-emerald-800">{pct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
              <Award className="w-4 h-4 text-amber-400" />
              Earn the <span className="text-foreground font-medium">{track.badge.name}</span> badge on completion
            </div>
          </Card>

          <p className="text-base text-muted-foreground leading-relaxed mb-8">{track.description}</p>

          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-4">What you'll be able to do</h2>
            <ul className="space-y-3">
              {track.outcomes.map((o) => (
                <li key={o} className="flex gap-3 text-sm text-muted-foreground leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 [.light_&]:text-emerald-800 shrink-0 mt-0.5" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">Before you start</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{track.prerequisites}</p>
          </section>

          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">How the lessons build on each other</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{track.progression}</p>
          </section>

          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-3">Who this track is not for</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{track.notFor}</p>
          </section>

          <h2 className="text-xl font-semibold mb-4">Lessons</h2>
          <div className="space-y-3">
            {track.lessons.map((lesson, i) => {
              const done = progress.lessons[lesson.slug]?.status === "completed";
              return (
                <Link
                  key={lesson.slug}
                  to={`/courses/${track.slug}/${lesson.slug}`}
                  className="block"
                >
                  <Card className="p-4 md:p-5 flex items-start gap-4 bg-white/[0.02] border-white/10 hover:border-emerald-500/40 hover:bg-white/[0.04] transition-all">
                    <div className="mt-1">
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 [.light_&]:text-emerald-800" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                        Lesson {i + 1}
                      </div>
                      <div className="font-semibold text-foreground mb-1">{lesson.title}</div>
                      <div className="text-sm text-muted-foreground leading-relaxed">{lesson.summary}</div>
                    </div>
                    <div className="text-xs text-muted-foreground inline-flex items-center gap-1 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5" /> {lesson.readingMinutes} min
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>

          {integratedOverview && <section className="mt-8 text-sm text-muted-foreground leading-relaxed">
            <h2 className="text-xl font-semibold text-foreground mb-3">Completion badge</h2>
            <p>{track.badge.name}: {track.badge.description} Educational simulation only — not financial advice.</p>
            <Link to="/courses" className="inline-block mt-4 underline">All courses</Link>
            <p className="mt-6">Educational simulation only — not financial advice. Virtual money; no brokerage transactions. Quotes may be delayed, cached, unavailable or fixed simulator values; generated charts are labelled separately. Practice results do not predict investment outcomes.</p>
          </section>}

          <div className="mt-10">
            <EducationalDisclaimer />
          </div>
        </main>
        <MegaFooter />
      </div>
    </>
  );
}
