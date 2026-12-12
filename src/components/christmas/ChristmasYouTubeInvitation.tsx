import { TradeHQYouTubeLink } from "@/components/TradeHQYouTubeLink";

type Placement = "countdown" | "before-start" | "completed";

const copy = {
  countdown: {
    title: "The countdown is on. The learning doesn't have to wait.",
    description: "Discover the stories behind the financial world through our free animated documentaries.",
    action: "Explore TradeHQ on YouTube",
  },
  "before-start": {
    title: "More stories beyond the mystery.",
    description: "Explore our free animated financial documentaries whenever you like.",
    action: "Discover our documentaries on YouTube",
  },
  completed: {
    title: "The mystery ends here. Your journey doesn't.",
    description: "Keep discovering the stories behind the financial world with TradeHQ's free animated documentaries.",
    action: "Subscribe to TradeHQ on YouTube",
  },
} as const;

// Render before-start only on the approved experience welcome screen, and
// completed only after a genuine completion, below the achievement/certificate.
// This component does not change launch eligibility, progress or gameplay.
export function ChristmasYouTubeInvitation({ placement }: { placement: Placement }) {
  const content = copy[placement];
  const compact = placement === "before-start";
  return (
    <aside aria-label="TradeHQ YouTube documentaries"
      className={`flex min-w-0 flex-col items-start gap-4 rounded-2xl border border-[#C8AA78]/50 bg-gradient-to-br from-[#18392e] to-[#0b2923] text-[#fcf3e2] sm:flex-row sm:items-center sm:justify-between ${compact ? "px-4 py-3" : "px-5 py-6 sm:px-7 sm:py-7"}`}>
      <div className="min-w-0 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#e7c68d]">
          <span aria-hidden="true">✦ </span> TradeHQ on YouTube
        </p>
        <h2 className={`font-serif leading-tight ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>{content.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#d7e2d5]">{content.description}</p>
      </div>
      <TradeHQYouTubeLink placement={placement}
        className={`inline-flex min-h-11 w-full max-w-full items-center justify-center gap-2 rounded-lg border border-[#e7c68d] px-4 py-2 text-center text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fcf3e2] sm:w-auto sm:shrink-0 ${compact ? "text-[#fcf3e2] hover:bg-white/10" : "bg-[#e7c68d] text-[#0b2923] hover:bg-[#fcf3e2]"}`}>
        {content.action}
      </TradeHQYouTubeLink>
    </aside>
  );
}
