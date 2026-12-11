import { setPendingPath } from "@/lib/pendingRedirect";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TrophyCollection } from "./TrophyCollection";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  FOUNDATIONS_COURSES, FOUNDATIONS_FINAL_CASE, FOUNDATIONS_VERSION,
  type CertificateMilestone, type GradedFoundationsAttempt, type getFoundationsEligibility,
} from "../../../supabase/functions/_shared/foundationsProgramme";
import type { DownloadableCertificate } from "@/lib/foundationsCertificatePdf";
import type { publicFoundationsAssessment } from "../../../supabase/functions/_shared/foundationsAssessment";

const checkpointLabels: Record<string, string> = {
  markets: "Markets and instruments",
  execution: "Order execution",
  quotes: "Quote provenance and freshness",
  risk: "Downside and risk",
  sizing: "Position sizing",
  reflection: "Practice and reflection",
  [FOUNDATIONS_FINAL_CASE]: "Final case",
};
const readingLinks = {
  "market-and-orders": ["/wiki/limit-order-vs-market-order", "Review order types"],
  "reading-prices": ["/learn-trading-guide", "Open the learning guide"],
  "risk-and-position-sizing": ["/wiki/risk-reward-ratio", "Review risk and reward"],
  "practice-and-reflection": ["/start", "Open the guided practice journey"],
} as const;

async function request<T>(accessToken: string, body: Record<string, unknown>, signal?: AbortSignal) {
  const { data, error } = await supabase.functions.invoke<T>("foundations-certificate", {
    body, headers: { Authorization: "Bearer " + accessToken }, signal,
  });
  if (error || !data) throw Error("The Foundations service is temporarily unavailable.");
  return data;
}

type Progress = ReturnType<typeof getFoundationsEligibility> & { status: string; programmeVersion: string; learningDays: number };
type Assessment = ReturnType<typeof publicFoundationsAssessment>;

const checkpointIds = new Set<string>(FOUNDATIONS_COURSES.flatMap(course => [...course.checkpoints]));
const courseIds = new Set<string>(FOUNDATIONS_COURSES.map(course => course.id));
const milestoneIds = new Set<string>(["first-course", "core-studies", "foundations"] satisfies CertificateMilestone[]);

function hasValidIds(value: unknown, allowed: ReadonlySet<string>): value is string[] {
  return Array.isArray(value) && value.length <= allowed.size
    && new Set(value).size === value.length
    && value.every(id => typeof id === "string" && allowed.has(id));
}

/** A recognized ID alone is not proof that its prerequisite was passed.
 * Fail closed if the account service returns contradictory course or award states.
 * The server remains the authority for grading and certificate issuance. */
function hasConsistentCompletion(snapshot: Progress): boolean {
  const passed = new Set(snapshot.passedCheckpoints);
  const expectedCourses = FOUNDATIONS_COURSES
    .filter(course => course.checkpoints.every(id => passed.has(id)))
    .map(course => course.id);
  const completed = new Set(snapshot.completedCourses);
  if (completed.size !== expectedCourses.length || expectedCourses.some(id => !completed.has(id))) return false;

  const expectedMilestones: CertificateMilestone[] = [];
  if (expectedCourses.length >= 1) expectedMilestones.push("first-course");
  if (expectedCourses.length >= 3) expectedMilestones.push("core-studies");
  if (expectedCourses.length === FOUNDATIONS_COURSES.length && snapshot.finalCasePassed) {
    expectedMilestones.push("foundations");
  }
  const milestones = new Set(snapshot.milestones);
  return milestones.size === expectedMilestones.length
    && expectedMilestones.every(id => milestones.has(id));
}

export function FoundationsProgrammePanel() {
  const { user, session, loading } = useAuth();
  return (
    <section className="mb-10 space-y-4" aria-labelledby="foundations-programme-title">
      <div>
        <h2 tabIndex={-1} id="foundations-programme-title" className="text-2xl font-bold tracking-tight">The Trade HQ Foundations programme</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Four short Foundations courses and a final case. Certificate eligibility comes from the scored checkpoints listed here. Ordinary course badges record separate personal progress. Your scored checkpoints are private to your account.
        </p>
      </div>
      <Card className="space-y-2 p-4 text-sm">
        <h3 className="font-semibold">How to earn a certificate</h3>
        <p className="text-muted-foreground">Sign in and score at least 4/5 on every checkpoint required by a course to complete it.</p>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li><strong>{certificateTitles["first-course"]}</strong> after any one course.</li>
          <li><strong>{certificateTitles["core-studies"]}</strong> after any three courses.</li>
          <li><strong>{certificateTitles.foundations}</strong> after all four courses and at least 8/10 on the final case.</li>
        </ul>
        <p className="text-muted-foreground">When you qualify, open Your private certificates below the courses, confirm your name and download the PDF.</p>
      </Card>
      {loading ? <p role="status">Checking your account…</p> :
        user && session?.user.id === user.id ?
          <Programme key={user.id} userId={user.id} token={session.access_token} /> :
          <>
            <div className="grid gap-3 sm:grid-cols-2" aria-label="Foundations courses and requirements">
              {FOUNDATIONS_COURSES.map(course => <Card key={course.id} className="space-y-2 p-4">
                <h3 className="font-semibold">{course.title}</h3>
                <p className="text-sm text-muted-foreground">Required checkpoints: {course.checkpoints.map(id => checkpointLabels[id]).join(", ")}. Score at least 4/5 on each.</p>
                <Link className="text-sm text-primary underline underline-offset-4" to={readingLinks[course.id][0]}>{readingLinks[course.id][1]}</Link>
              </Card>)}
            </div>
            <Link to="/auth" onClick={() => setPendingPath("/achievements#course-certificates")} className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4">Sign in to take a scored checkpoint</Link>
            <TrophyCollection />
          </>}
    </section>
  );
}

function Programme({ userId, token }: { userId: string; token: string }) {
  const queryClient = useQueryClient();
  const [openCheckpoint, setOpenCheckpoint] = useState<string | null>(null);
  const [selectedCertificate, selectCertificate] = useState<CertificateMilestone | null>(null);
  const certificateHeading = useRef<HTMLHeadingElement>(null);
  const progressKey = ["foundations-programme", userId];
  const progress = useQuery({
    queryKey: progressKey,
    queryFn: async ({ signal }) => {
      const snapshot = await request<Progress>(token, { action: "progress" }, signal);
      if (snapshot.status !== "available" || snapshot.programmeVersion !== FOUNDATIONS_VERSION
          || !hasValidIds(snapshot.passedCheckpoints, checkpointIds)
          || !hasValidIds(snapshot.completedCourses, courseIds) || !hasValidIds(snapshot.milestones, milestoneIds)
          || typeof snapshot.finalCasePassed !== "boolean" || typeof snapshot.perfectSizing !== "boolean"
          || (snapshot.perfectSizing && !snapshot.passedCheckpoints.includes("sizing"))
          || !Number.isInteger(snapshot.learningDays) || snapshot.learningDays < 0 || snapshot.learningDays > 7
          || !hasConsistentCompletion(snapshot)) {
        throw Error("Foundations progress unavailable.");
      }
      return snapshot;
    },
    retry: false,
    refetchOnMount: "always",
    gcTime: 0,
  });
  const passed = progress.isError ? undefined : progress.data?.passedCheckpoints;
  const completed = progress.isError ? undefined : progress.data?.completedCourses;
  const eligible = progress.isError ? [] : progress.data?.milestones ?? [];
  const canClaimFromCheckpoint = eligible.includes("first-course") && FOUNDATIONS_COURSES.some(
    course => completed?.includes(course.id) && course.checkpoints.some(id => id === openCheckpoint),
  );
  return (
    <>
      {progress.isPending && <p role="status">Checking Foundations progress…</p>}
      {progress.isError && <p role="status" className="text-sm">
        Foundations progress is temporarily unavailable. <button className="underline" onClick={() => void progress.refetch()}>Retry</button>
      </p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {FOUNDATIONS_COURSES.map(course => (
          <Card key={course.id} className="p-4">
            <h3 className="font-semibold">{course.title}</h3>
            <p className="text-sm text-muted-foreground">
              {completed?.includes(course.id) ? "Course completed" : "Score 4/5 on each required checkpoint."}
            </p>
            <Link className="text-sm text-primary underline underline-offset-4" to={readingLinks[course.id][0]}>{readingLinks[course.id][1]}</Link>
            <div className="mt-3 flex flex-wrap gap-2">
              {course.checkpoints.map(id => <Button key={id} size="sm" variant="outline" className="h-auto whitespace-normal"
                onClick={() => setOpenCheckpoint(id)}>{checkpointLabels[id]}{passed?.includes(id) ? " · Passed" : ""}</Button>)}
            </div>
          </Card>
        ))}
      </div>
      <Button variant="outline" onClick={() => setOpenCheckpoint(FOUNDATIONS_FINAL_CASE)}>
        {progress.data?.finalCasePassed && !progress.isError ? "Final case · Passed" : "Open final case · 8/10 to pass"}
      </Button>
      {openCheckpoint && <Checkpoint key={openCheckpoint} id={openCheckpoint} userId={userId} token={token}
        refresh={() => void queryClient.invalidateQueries({ queryKey: progressKey })}
        close={() => setOpenCheckpoint(null)}
        onClaim={canClaimFromCheckpoint ? () => {
          selectCertificate("first-course");
          certificateHeading.current?.focus({ preventScroll: true });
          certificateHeading.current?.scrollIntoView({ block: "start" });
        } : undefined} />}
      <CertificateDownloads userId={userId} token={token} eligible={eligible}
        selected={selectedCertificate} select={selectCertificate} heading={certificateHeading} />
      <TrophyCollection progress={progress.isError ? undefined : progress.data} checking={progress.isPending} />
    </>
  );
}

function Checkpoint({ id, userId, token, refresh, close, onClaim }: {
  id: string; userId: string; token: string; refresh: () => void; close: () => void; onClaim?: () => void;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const query = useQuery({
    queryKey: ["foundations-assessment", userId, id],
    queryFn: async ({ signal }) => {
      const result = await request<{ assessment: Assessment; status: string }>(token,
        { action: "assessment", programmeVersion: FOUNDATIONS_VERSION, assessmentId: id }, signal);
      if (result.status !== "available" || result.assessment?.assessmentId !== id
          || result.assessment.programmeVersion !== FOUNDATIONS_VERSION || !Array.isArray(result.assessment.questions)) {
        throw Error("This checkpoint is unavailable.");
      }
      return result.assessment;
    },
    retry: false,
    gcTime: 0,
  });
  useEffect(() => {
    if (!query.data) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }, [query.data]);
  const grade = useMutation({
    mutationFn: async (selected: number[]) => {
      const result = await request<{ grade: GradedFoundationsAttempt; status: string }>(token,
        { action: "grade", programmeVersion: FOUNDATIONS_VERSION, assessmentId: id, answers: selected });
      if (result.status !== "graded" || result.grade?.assessmentId !== id || result.grade.programmeVersion !== FOUNDATIONS_VERSION) {
        throw Error("The checkpoint result is unavailable.");
      }
      return result.grade;
    },
    onSuccess: refresh,
    onSettled: () => { submitting.current = false; },
  });
  const questions = query.data?.questions ?? [];
  return (
    <Card role="region" aria-labelledby="foundations-checkpoint-heading" className="p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 ref={heading} id="foundations-checkpoint-heading" tabIndex={-1} className="scroll-mt-28 text-lg font-semibold">{query.data?.title ?? checkpointLabels[id]}</h3>
        <Button type="button" variant="ghost" onClick={close}>Close checkpoint</Button>
      </div>
      {query.isPending && <p role="status">Loading questions…</p>}
      {query.isError && <p role="status" className="text-sm">This checkpoint is temporarily unavailable.{" "}
        <button className="underline" onClick={() => void query.refetch()}>Retry</button></p>}
      {query.data && !query.isError && <form className="mt-4 space-y-4" onSubmit={event => {
        event.preventDefault();
        if (submitting.current || Object.keys(answers).length !== questions.length) return;
        submitting.current = true;
        grade.mutate(questions.map((_, index) => answers[index]));
      }}>
        <p className="text-sm text-muted-foreground">Only submitted scores are saved. Reloading or closing this checkpoint clears unfinished answers.</p>
        {query.data.caseDescription && <p className="text-sm">{query.data.caseDescription}</p>}
        {questions.map((question, index) => <fieldset key={index} disabled={grade.isPending} className="space-y-1 rounded-xl border p-3">
          <legend className="px-1 font-medium">{index + 1}. {question.prompt}</legend>
          {question.choices.map((choice, choiceIndex) => <label key={choiceIndex} className="flex items-start gap-2 py-1 text-sm">
            <input className="mt-1" type="radio" name={"foundations-" + index} required checked={answers[index] === choiceIndex}
              onChange={() => { grade.reset(); setAnswers(previous => ({ ...previous, [index]: choiceIndex })); }} />
            {choice}
          </label>)}
        </fieldset>)}
        <Button type="submit" disabled={grade.isPending || Object.keys(answers).length !== questions.length}>
          {grade.isPending ? "Scoring…" : "Submit answers"}
        </Button>
        {grade.isSuccess && <p role="status">Score {grade.data.points}/{grade.data.possible}. {grade.data.points >= grade.data.possible * 0.8 ? "Passed." : "Keep practising and try again when ready."}</p>}
        {grade.isSuccess && grade.data.points >= grade.data.possible * 0.8 && onClaim && (
          <Button type="button" variant="outline" className="min-h-11" onClick={onClaim}>Claim your certificate</Button>
        )}
        {grade.isError && <p role="alert">Your result could not be confirmed. Your selected answers are still here.</p>}
      </form>}
    </Card>
  );
}

const certificateTitles = {
  "first-course": "First Course Certificate",
  "core-studies": "Core Studies Certificate",
  foundations: "Foundations Completion Certificate",
} satisfies Record<CertificateMilestone, string>;

function CertificateDownloads({ userId, token, eligible, selected, select, heading }: {
  userId: string; token: string; eligible: CertificateMilestone[];
  selected: CertificateMilestone | null; select: (value: CertificateMilestone) => void;
  heading: { readonly current: HTMLHeadingElement | null };
}) {
  if (!eligible.length) return null;
  return (
    <section className="space-y-3" aria-labelledby="foundation-certificates-heading">
      <h3 ref={heading} id="foundation-certificates-heading" tabIndex={-1} className="scroll-mt-28 text-lg font-semibold">Your private certificates</h3>
      <div className="flex flex-wrap gap-2">
        {eligible.map(milestone => <Button key={milestone} variant="outline" className="h-auto whitespace-normal"
          aria-pressed={selected === milestone} onClick={() => select(milestone)}>{certificateTitles[milestone]}</Button>)}
      </div>
      {selected && eligible.includes(selected) && <CertificateDownload key={selected} userId={userId} token={token} milestone={selected} />}
    </section>
  );
}

function CertificateDownload({ userId, token, milestone }: {
  userId: string; token: string; milestone: CertificateMilestone;
}) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [verificationLink, setVerificationLink] = useState("");
  const verificationPending = useRef(false);
  const [renderError, setRenderError] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const active = useRef(false);
  const submitting = useRef(false);
  const downloadPending = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  const queryClient = useQueryClient();
  const key = ["foundations-certificate", userId, milestone];
  type CertificateResponse = { status: "available"; certificate: DownloadableCertificate } | { status: "not_issued" };
  const query = useQuery({
    queryKey: key, gcTime: 0, retry: false,
    queryFn: async ({ signal }) => {
      const result = await request<CertificateResponse>(token, { action: "certificate", milestone }, signal);
      if (result.status === "not_issued") return null;
      if (result.status !== "available" || result.certificate?.milestone !== milestone
          || !Number.isInteger(result.certificate.nameRevision)) {
        throw Error("Certificate unavailable.");
      }
      return result.certificate;
    },
  });
  const issue = useMutation({
    mutationFn: async ({ recipientName, expectedRevision }: { recipientName: string; expectedRevision?: number }) => {
      const body = expectedRevision === undefined ? { milestone, recipientName } :
        { action: "correct_name", milestone, recipientName, expectedRevision };
      const result = await request<CertificateResponse>(token, body);
      if (result.status !== "available" || result.certificate?.milestone !== milestone
          || !Number.isInteger(result.certificate.nameRevision)) {
        throw Error("Certificate could not be confirmed.");
      }
      return result.certificate;
    },
    onSuccess: certificate => {
      if (active.current) {
        queryClient.setQueryData(key, certificate);
        setVerificationLink("");
        setEditing(false);
      }
    },
    onError: (_, variables) => {
      if (active.current && variables.expectedRevision !== undefined) void query.refetch();
    },
    onSettled: () => { submitting.current = false; },
  });
  const verification = useMutation({
    mutationFn: async (enabled: boolean) => {
      const expectedRevision = query.data?.nameRevision;
      const result = await request<{ status: string; verificationActive: boolean; token?: string }>(token,
        { action: "set_verification", milestone, enabled, expectedRevision });
      if (result.status !== "available" || result.verificationActive !== enabled
          || (enabled && !/^[a-f0-9]{64}$/.test(result.token ?? ""))) {
        throw Error("Verification sharing could not be confirmed.");
      }
      return result;
    },
    onSuccess: result => {
      if (!active.current) return;
      queryClient.setQueryData<DownloadableCertificate>(key, previous =>
        previous && { ...previous, verificationActive: result.verificationActive });
      setVerificationLink(result.token ? window.location.origin + "/certificate/verify#" + result.token : "");
    },
    onError: () => { if (active.current) void query.refetch(); },
    onSettled: () => { verificationPending.current = false; },
  });
  const shareVerification = (enabled: boolean) => {
    if (verificationPending.current) return;
    verificationPending.current = true;
    setVerificationLink("");
    verification.mutate(enabled);
  };

  const download = async (certificate: DownloadableCertificate) => {
    if (downloadPending.current) return;
    downloadPending.current = true;
    setDownloading(true);
    setRenderError(false);
    try {
      const { renderFoundationsCertificatePdf } = await import("@/lib/foundationsCertificatePdf");
      const file = await renderFoundationsCertificatePdf(certificate);
      if (!active.current) return;
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "The-Trade-HQ-" + milestone + ".pdf";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      if (active.current) setRenderError(true);
    } finally {
      downloadPending.current = false;
      if (active.current) setDownloading(false);
    }
  };

  return (
    <Card className="space-y-3 p-4">
      {query.isPending && <p role="status">Checking your private certificate…</p>}
      {query.isError && <p role="status">Your certificate is temporarily unavailable.{" "}
        <button className="underline" onClick={() => void query.refetch()}>Retry</button></p>}
      {query.isSuccess && query.data && !editing && <>
        <p className="text-sm">Issued to <strong>{query.data.recipientName}</strong></p>
        <Button disabled={downloading} onClick={() => void download(query.data!)}>
          {downloading ? "Preparing PDF…" : "Download PDF"}
        </Button>
        <Button variant="ghost" disabled={downloading || verification.isPending} onClick={() => {
          issue.reset();
          setName(query.data!.recipientName);
          setEditing(true);
        }}>Correct recipient name</Button>
        {renderError && <p role="alert">Your certificate is saved. The PDF could not be rendered. Please retry.</p>}
        <div className="space-y-2 border-t pt-3">
          <p className="text-sm font-medium">Public verification is {query.data.verificationActive ? "on" : "off"}</p>
          <p className="text-sm text-muted-foreground">
            Anyone with the link can see the certificate type and issue date. Correcting the name or creating a new link makes earlier links stop working.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={verification.isPending || query.isFetching}
              onClick={() => shareVerification(true)}>
              {query.data.verificationActive ? "Create replacement verification link" : "Enable verification and create link"}
            </Button>
            {query.data.verificationActive && <Button type="button" variant="ghost"
              disabled={verification.isPending || query.isFetching} onClick={() => shareVerification(false)}>
              Withdraw verification
            </Button>}
          </div>
          {verificationLink && <label className="block text-sm">Verification link
            <input readOnly value={verificationLink} onFocus={event => event.currentTarget.select()}
              className="mt-1 block w-full rounded-md border bg-background px-2 py-1" />
          </label>}
          {verification.isError && <p role="alert">Verification sharing could not be confirmed. Check its current state before retrying.</p>}
        </div>
      </>}
      {query.isSuccess && (!query.data || editing) && <form className="space-y-3" onSubmit={event => {
        event.preventDefault();
        if (submitting.current || !name.trim() || query.isFetching) return;
        submitting.current = true;
        issue.mutate({ recipientName: name.trim(), expectedRevision: query.data?.nameRevision });
      }}>
        <label className="block text-sm font-medium">Recipient name
          <input required value={name} maxLength={150} autoComplete="name" disabled={issue.isPending}
            onChange={event => setName(event.target.value)} className="mt-1 block w-full rounded-md border bg-background px-3 py-2" />
        </label>
        <p className="text-sm text-muted-foreground">
          {name.trim() ? <>Confirm the name as it should appear on the certificate. <strong>{name.trim()}</strong></> :
            "Enter and review the name to be printed. This certificate is private by default."}
        </p>
        {editing && <p className="text-sm text-muted-foreground">
          Future downloads will use the corrected name. The certificate ID and issue date stay the same. Earlier copies remain with their holders.
        </p>}
        <Button type="submit" disabled={issue.isPending || query.isFetching || !name.trim()}>
          {issue.isPending ? "Saving…" : editing ? "Save corrected name" : "Confirm name and issue"}
        </Button>
        {editing && <Button type="button" variant="ghost" disabled={issue.isPending} onClick={() => setEditing(false)}>Cancel</Button>}
        {issue.isError && <p role="alert">The change could not be confirmed. Review the name and retry.</p>}
      </form>}
    </Card>
  );
}
