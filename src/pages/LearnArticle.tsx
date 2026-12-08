import { TradeHQVideo } from "@/components/TradeHQVideo";
import { getRouteMetadataOverride } from "@/lib/routeMetadataOverrides";
import { RouteAnswer, RouteNextActions } from "@/components/RouteLead";
import NotFound from "./NotFound";
import { useParams, Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Navigation } from "@/components/Navigation";
import { MegaFooter } from "@/components/MegaFooter";
import { ArrowRight, Home, ChevronRight, Clock, BookOpen } from "lucide-react";
import { guestArticlePublisherNote, LEARN_ARTICLES } from "@/lib/learnArticles";
import { ARTICLE_REFERENCES } from "@/lib/articleReferences";
import { SEOSection } from "@/components/SEOSection";
import { ContextualLinks } from "@/components/ContextualLinks";

const DOMAIN = "https://www.thetradehq.com";

function normalizeLearnHref(href: string) {
  if (!href.startsWith("/learn/")) return href;
  if (href.startsWith("/learn/article/")) return href;
  const slug = href.replace("/learn/", "").trim();
  return `/learn/article/${slug}`;
}

export default function LearnArticle() {
  const { slug } = useParams<{ slug: string }>();
  const article = LEARN_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return <NotFound />;
  }

  const resources = [...(ARTICLE_REFERENCES[article.slug] || []), ...article.relatedLinks];
  const metadata = getRouteMetadataOverride(`/learn/article/${article.slug}`);
  const title = metadata?.title ?? `${article.title} | TradeHQ Learn`;
  const description = metadata?.description ?? article.metaDescription;
  const articleUrl = `${DOMAIN}/learn/article/${article.slug}`;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${DOMAIN}/` },
      { "@type": "ListItem", position: 2, name: "Learn", item: `${DOMAIN}/learn` },
      { "@type": "ListItem", position: 3, name: article.title, item: articleUrl },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: metadata?.h1 ?? article.title,
    description,
    image: [`${DOMAIN}/tradehq-preview-2026.png`],
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    url: articleUrl,

    author: article.author
      ? { "@type": "Person", name: article.author }
      : { "@type": "Person", name: "Anuga Weerasinghe", url: `${DOMAIN}/about` },
    publisher: {
      "@type": "Organization",
      name: "TradeHQ",
      url: `${DOMAIN}/`,
      logo: { "@type": "ImageObject", url: `${DOMAIN}/logo.png` },
    },
  };

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={articleUrl} />
        <meta name="robots" content="index, follow" />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={articleUrl} />
        <meta property="og:image" content={`${DOMAIN}/tradehq-preview-2026.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={`${DOMAIN}/tradehq-preview-2026.png`} />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navigation />
        <main data-publisher-notes={`/learn/article/${article.slug}`} className="pt-20 pb-16">
          <div className="container mx-auto px-6 max-w-4xl">
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                <Home className="w-4 h-4" />Home
              </Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/learn" className="hover:text-foreground transition-colors">Learn</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-foreground truncate">{article.title}</span>
            </nav>

            <article className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-8 md:p-10 backdrop-blur-xl">
              <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" />{article.readTime}</span>
                {!article.author && <span className="inline-flex items-center gap-1.5"><BookOpen className="w-4 h-4" />Beginner Guide</span>}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{metadata?.h1 ?? article.title}</h1>
              {article.author && <p className="mb-2 text-sm font-medium">By {article.author}</p>}
              {metadata?.answer && <><RouteAnswer metadata={metadata} /><RouteNextActions metadata={metadata} /></>}
              {!article.author && <p className="text-sm text-muted-foreground mb-6">
                Published by TradeHQ. <Link to="/about" className="underline underline-offset-4">Site creator and editorial approach: Anuga Weerasinghe</Link>.
                {" "}{article.sourceCheck ? `Source check: ${article.sourceCheck.date}. ${article.sourceCheck.scope}` : "This page has no recorded editorial review date."}
              </p>}
              {!metadata?.answer && <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-8">{article.summary}</p>}

              {article.slug === "how-to-read-stock-charts" && <TradeHQVideo variant="candlestick" />}

              <div className="space-y-10">
                {article.sections.map((section, sectionIndex) => (
                  <section key={`${section.heading}-${sectionIndex}`}>
                    <h2 className="text-2xl font-semibold mb-4">{section.heading}</h2>
                    <div className="space-y-4">
                      {section.paragraphs.map((paragraph, paragraphIndex) => (
                        <p key={`${section.heading}-${paragraphIndex}`} className="text-base leading-8 text-foreground/90">{paragraph}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              {resources.length > 0 && (
                <section className="mt-12 border-t border-white/[0.08] pt-8">
                  <h3 className="text-xl font-semibold mb-4">Sources and Related Resources</h3>
                  {article.author && <p className="mb-4 text-sm text-muted-foreground">{guestArticlePublisherNote(article.sourceCheck)}</p>}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {resources.map((link) => (
                      <Link key={link.href} to={normalizeLearnHref(link.href)} className="rounded-2xl border border-white/[0.08] bg-card/40 px-4 py-3 text-sm font-medium text-foreground transition-all hover:border-primary/30 hover:text-primary">
                        <span className="inline-flex items-center gap-2">{link.label}<ArrowRight className="w-4 h-4" /></span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              <section className="mt-12 rounded-2xl border border-primary/15 bg-primary/[0.04] p-6">
                <h3 className="text-xl font-semibold mb-2">Ready to practice?</h3>
                <p className="text-muted-foreground mb-4">Study what you learned with $100,000 in virtual cash. No real money is traded.</p>
                <Link to="/trade" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold !text-primary-foreground transition-opacity hover:opacity-90 shadow-[0_0_22px_hsl(168_100%_50%/0.3)]">
                  Open the virtual simulator <ArrowRight className="w-4 h-4" />
                </Link>
              </section>

              <ContextualLinks variant="learn" />

              <SEOSection
                path={`/learn/article/${article.slug}`}
                faqHeading={article.title}
                breadcrumbs={[
                  { label: "Learn", href: "/learn" },
                  { label: article.title },
                ]}
                hideVisibleBreadcrumb
                faqs={[
                  {
                    question: `What is "${article.title}" about?`,
                    answer: article.summary,
                  },
                  {
                    question: "Is this guide free?",
                    answer:
                      "Yes — every TradeHQ Learning Center article is free and requires no signup. (Educational simulation only — not financial advice.)",
                  },
                  {
                    question: "How can I practice what I just read?",
                    answer:
                      "Use the virtual simulator for supported concepts; other topics, including pending orders and unsupported indicators, are separate classroom examples. No real money is traded. Provider references and practice charts have separate source labels. The educational mentor uses a built-in answer library and does not call an AI provider.",
                  },
                  {
                    question: "What should I read next?",
                    answer:
                      "Browse the related links above, or visit the Learning Center hub for structured beginner-to-advanced trading courses.",
                  },
                ]}
              />
            </article>
          </div>
        </main>
        <MegaFooter />
      </div>
    </>
  );
}
