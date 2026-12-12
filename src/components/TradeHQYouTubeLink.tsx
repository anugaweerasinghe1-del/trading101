import type { ReactNode } from "react";
import { Youtube } from "lucide-react";

// Channel ID verified against the connected TradeHQ Metricool brand.
export const TRADEHQ_YOUTUBE_URL = "https://www.youtube.com/channel/UClpr71a-gKsKFM4aoH5YALQ";

export type YouTubePlacement = "homepage" | "footer" | "countdown" | "before-start" | "completed";

export function TradeHQYouTubeLink({ placement, className, children }: {
  placement: YouTubePlacement;
  className: string;
  children: ReactNode;
}) {
  // Placement identifies the UI only. No click telemetry, cookies or third-party
  // embed: current analytics consent does not cover outbound social clicks.
  return (
    <a href={TRADEHQ_YOUTUBE_URL} target="_blank" rel="noopener noreferrer"
      data-youtube-placement={placement} className={className}>
      <Youtube className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </a>
  );
}
