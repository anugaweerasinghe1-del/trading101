import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { z } from "zod";
import { Navigation } from "@/components/Navigation";
import { MegaFooter } from "@/components/MegaFooter";
import { EducationalDisclaimer } from "@/components/EducationalDisclaimer";
import { SEOSection } from "@/components/SEOSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DirectContactOption } from "@/components/DirectContactOption";
import { toast } from "sonner";
import { Mail, Phone, Clock, MessageSquare } from "lucide-react";

const DOMAIN = "https://www.thetradehq.com";
const OWNER_EMAIL = "anugaweerasinghe1@gmail.com";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name")
    .max(100, "Name must be 100 characters or fewer"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(255, "Email must be 255 characters or fewer"),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(150, "Subject must be 150 characters or fewer"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be 2000 characters or fewer"),
});

export default function Contact() {
  const [searchParams] = useSearchParams();
  const [loadedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  // Only a small allowlist of public, non-identifying Arena feedback values is
  // accepted. The query never triggers an email or sends any data by itself.
  const [form, setForm] = useState(() => {
    const rating = searchParams.get("source") === "practice-arena" ? searchParams.get("rating") : null;
    const descriptions: Record<string, string> = {
      useful: "useful", confusing: "confusing", "too-easy": "too easy",
    };
    const description = rating && Object.prototype.hasOwnProperty.call(descriptions, rating)
      ? descriptions[rating] : null;
    return {
      name: "", email: "", website: "",
      subject: description ? "Practice Arena feedback" : "",
      message: description
        ? "I found the Practice Arena " + description + ".\n\nWhat I'd like improved:\n"
        : "",
    };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [manualDraft, setManualDraft] = useState<string | null>(null);

  const prepareDraft = () => {
    setErrors({});
    setManualDraft(null);

    // Honeypot + timing spam protection: no data leaves the browser.
    if (form.website.trim() !== "") return null;
    if (Date.now() - loadedAt < 2500) {
      toast.error("Please take a moment to review your message before sending.");
      return null;
    }

    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]?.toString() ?? "form";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return null;
    }

    const { name, email, subject, message } = parsed.data;
    const mailSubject = `[TradeHQ] ${subject}`;
    const mailBody = `${message}\n\n— ${name} (${email})`;
    return {
      subject: mailSubject,
      body: mailBody,
      plainText: `To: ${OWNER_EMAIL}\nSubject: ${mailSubject}\n\n${mailBody}`,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const draft = prepareDraft();
    if (!draft) return;
    setSubmitting(true);
    window.location.href = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;
    toast.message("Email draft requested. Press Send in your email app; TradeHQ has not sent it.");
    setSubmitting(false);
  };

  const copyForWebmail = async () => {
    const draft = prepareDraft();
    if (!draft) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(draft.plainText);
      toast.success("Draft copied. Paste it into your webmail and press Send.");
    } catch {
      setManualDraft(draft.plainText);
      toast.message("Clipboard access unavailable. Copy the selectable draft shown below.");
    }
  };

  const setField = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <>
      <Helmet>
        <title>Contact TradeHQ | Get in Touch</title>
        <meta
          name="description"
          content="Contact TradeHQ for questions, feedback or partnership inquiries. Reach the team by email, phone, or the contact form."
        />
        <link rel="canonical" href={`${DOMAIN}/contact`} />
        <meta name="robots" content="index, follow" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Contact TradeHQ | Get in Touch" />
        <meta
          property="og:description"
          content="Get in touch with TradeHQ by email, phone, or a simple contact form."
        />
        <meta property="og:url" content={`${DOMAIN}/contact`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navigation />

        <main className="container mx-auto px-4 pt-28 max-w-4xl pb-24 md:pb-12">
          <header className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
              <MessageSquare className="w-8 h-8 text-primary" aria-hidden="true" />
            </div>
            <h1 className="text-4xl font-bold mb-4">Contact TradeHQ</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Questions, feedback or partnership inquiries? Reach out and we will respond as soon as we can.
            </p>
          </header>

          <div className="grid gap-6 md:grid-cols-2 mb-10">
            <a
              href={`mailto:${OWNER_EMAIL}`}
              className="glass-liquid-card p-5 flex items-center gap-4 hover:border-primary/30 transition-colors"
            >
              <span className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Mail className="w-5 h-5 text-primary" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Email</div>
                <div className="text-sm font-medium text-foreground break-all">{OWNER_EMAIL}</div>
              </div>
            </a>
            <a
              href="tel:+94714897346"
              className="glass-liquid-card p-5 flex items-center gap-4 hover:border-primary/30 transition-colors"
            >
              <span className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Phone className="w-5 h-5 text-primary" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Phone</div>
                <div className="text-sm font-medium text-foreground">+94 71 489 7346</div>
              </div>
            </a>
          </div>

          <section className="glass-liquid-card p-6 mb-8" aria-labelledby="contact-form-heading">
            <h2 id="contact-form-heading" className="text-xl font-semibold mb-2">Send a message</h2>
            <p className="text-xs text-muted-foreground mb-6 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" /> Response times vary depending on the request.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={setField("website")}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={setField("name")}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                  />
                  {errors.name && (
                    <p id="name-error" className="text-xs text-destructive mt-1">{errors.name}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={255}
                    value={form.email}
                    onChange={setField("email")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                  />
                  {errors.email && (
                    <p id="email-error" className="text-xs text-destructive mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  name="subject"
                  required
                  maxLength={150}
                  value={form.subject}
                  onChange={setField("subject")}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? "subject-error" : undefined}
                />
                {errors.subject && (
                  <p id="subject-error" className="text-xs text-destructive mt-1">{errors.subject}</p>
                )}
              </div>

              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  maxLength={2000}
                  value={form.message}
                  onChange={setField("message")}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "message-error" : undefined}
                />
                {errors.message && (
                  <p id="message-error" className="text-xs text-destructive mt-1">{errors.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? "Opening…" : "Open email app"}
                </Button>
                <Button type="button" variant="outline" onClick={() => void copyForWebmail()} className="w-full sm:w-auto">
                  Copy draft for webmail
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                These two draft options never send a message automatically. Open your email app, or copy the draft into{" "}
                <a href="https://mail.google.com/" target="_blank" rel="noopener noreferrer" className="mx-1 underline text-primary">Gmail</a>{" "}
                or your preferred webmail service, then press Send there. TradeHQ does not store this message.
              </p>
              <DirectContactOption values={form} validate={() => Boolean(prepareDraft())} />
              {manualDraft && (
                <div className="space-y-2" role="status" aria-live="polite">
                  <Label htmlFor="manual-email-draft">Copy this draft and paste it into your email</Label>
                  <Textarea id="manual-email-draft" value={manualDraft} readOnly rows={9} onFocus={e => e.currentTarget.select()} />
                </div>
              )}
            </form>
          </section>

          <EducationalDisclaimer variant="inline" className="my-0" />

          <section className="glass-liquid-card p-6 mt-8" aria-labelledby="contact-expectations">
            <h2 id="contact-expectations" className="text-xl font-semibold mb-3">What to expect when you write to us</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              TradeHQ is a small independent project rather than a company with a support desk, so
              messages are read and answered by the person who builds the site. In practice that means
              response times vary with request volume and can take longer over a
              weekend or a public holiday. Nothing is auto-responded to by TradeHQ.
              You can open an email draft or copy it into webmail. Where configured, a separate
              direct-send option delivers a validated message through Cloudflare and an email
              provider to the maintainer; the app does not retain direct-send message bodies in its own database.
              The maintainer’s email provider retains delivered messages according to its settings.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-3">
              Bug reports are the most useful thing you can send. If something behaved unexpectedly,
              include the page address you were on, the browser and device you were using, what you
              expected to happen and what actually happened. A screenshot removes most of the
              guesswork. For a problem with a simulated trade, mention the ticker and roughly when it
              happened. Guest positions are browser-held; signed-in cash and open positions may also
              be stored by account sync when that service is available. Do not send passwords or private financial records.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-3">
              Feature suggestions are welcome and genuinely do shape the public roadmap — several of
              the items already shipped started as a message from a reader. If you are writing about a
              partnership, an educational collaboration or use of the material in a classroom, say so
              in the subject line and include enough detail that the first reply can be a useful one
              rather than a request for more information.
            </p>
          </section>

          <section className="glass-liquid-card p-6 mt-6" aria-labelledby="contact-cannot-help">
            <h2 id="contact-cannot-help" className="text-xl font-semibold mb-3">What we cannot help with</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We cannot tell you what to buy or sell, review your real portfolio, or comment on whether
              a particular asset is a good investment. TradeHQ is an educational simulator and is not a
              broker, an adviser or a research house, so any such answer would be both unhelpful and
              inappropriate. Questions about tax, residency rules or the legality of a real brokerage
              account in your country need a licensed professional where you live — the country guides
              point to the relevant regulator, but they are context, not advice.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-3">
              Guest practice records are stored in the browser that created them. Optional account sync
              stores account cash, positions and server-recorded trades for restoration on another device when the service is
              available. Earlier guest trade history and journal entries remain browser-held.
              Guest lesson progress and badges are saved in the browser; signed-in lesson completion,
              unfinished quiz answers, reading position and first-trade journey progress can also be
              synced privately between devices when online. Clearing browser data removes the local copy,
              but does not delete a saved account record. Daily streaks and private journals are not
              included in the learning sync, and portfolio backups do not restore lessons.
            </p>
          </section>

          <section className="mt-6" aria-labelledby="contact-quick-links">
            <h2 id="contact-quick-links" className="text-xl font-semibold mb-3">Answers you might not need to write in for</h2>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1.5">
              <li><a className="hover:text-foreground underline-offset-4 hover:underline" href="/about">About TradeHQ</a> — who builds it, what it is and what it deliberately is not.</li>
              <li><a className="hover:text-foreground underline-offset-4 hover:underline" href="/courses">Courses</a> — structured tracks, with quizzes and completion badges.</li>
              <li><a className="hover:text-foreground underline-offset-4 hover:underline" href="/wiki">Trading glossary</a> — plain-language definitions of the terms used across the site.</li>
              <li><a className="hover:text-foreground underline-offset-4 hover:underline" href="/roadmap">Roadmap</a> — what has shipped and what is planned next.</li>
              <li><a className="hover:text-foreground underline-offset-4 hover:underline" href="/privacy">Privacy</a> and <a className="hover:text-foreground underline-offset-4 hover:underline" href="/terms">Terms</a> — what is stored, and the rules for using the simulator.</li>
            </ul>
          </section>

          <SEOSection
            path="/contact"
            faqHeading="Contact"
            breadcrumbs={[{ label: "Contact" }]}
            faqs={[
              {
                question: "How quickly does TradeHQ respond?",
                answer:
                  "Response times vary depending on the request and may be longer on weekends or holidays.",
              },
              {
                question: "Does TradeHQ offer investment advice by email?",
                answer:
                  "No. TradeHQ is an educational simulator and does not provide financial, investment, legal or tax advice via email, phone or the platform itself.",
              },
              {
                question: "Can I request a feature or report a bug?",
                answer:
                  "Yes — please use the contact form or email us directly. Feature ideas are reviewed for the public roadmap.",
              },
            ]}
          />
        </main>

        <MegaFooter />
      </div>
    </>
  );
}
