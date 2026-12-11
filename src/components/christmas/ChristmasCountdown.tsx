import { useEffect, useState, type ReactNode } from "react";
import { christmasSeason } from "@/lib/christmasSeason";
import { ChristmasMotionToggle } from "./ChristmasDecorations";
import "./ChristmasCountdown.css";

const launch = christmasSeason.launch;
const deadline = Date.parse(launch);
const units = ["Days", "Hours", "Minutes", "Seconds"];

export function ChristmasCountdown({ approvedExperience }: { approvedExperience?: ReactNode } = {}) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [showClock, setShowClock] = useState(true);

  useEffect(() => {
    let timeout: number;
    function update() {
      window.clearTimeout(timeout);
      const milliseconds = deadline - Date.now();
      setRemaining(Math.max(0, Math.ceil(milliseconds / 1000)));
      if (milliseconds > 0) timeout = window.setTimeout(update, milliseconds % 1000 || 1000);
    }
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  if (remaining === 0 && approvedExperience != null) return <>{approvedExperience}</>;
  const seconds = remaining ?? 0;
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60, seconds % 60];

  return (
    <section className="christmas-mystery" aria-labelledby="christmas-mystery-title">
      <img className="christmas-mystery-photo" src="/christmas-media/market.webp" alt="" />
      <div className="christmas-mystery-copy">
        <h1 id="christmas-mystery-title">Christmas Market Mystery</h1>
        <p className="christmas-mystery-deck">This Christmas, look beyond the lights.</p>
        <p>Something doesn’t quite add up behind the Christmas celebrations.</p>
        <div className="christmas-mystery-gate">
          <p role="status">{remaining === 0 ? "The investigation is still being prepared. Please check back soon." : ""}</p>
          {remaining !== 0 && <>
            <p><time dateTime={launch}>December 14, 2026 · 12:00 AM Sri Lanka time (UTC+5:30)</time></p>
            {showClock && <div role="timer" aria-label="Time until the investigation" className="christmas-mystery-clock">
              {units.map((unit, index) => <div key={unit}>
                <strong>{remaining === null ? "––" : String(values[index]).padStart(2, "0")}</strong>{" "}{unit}
              </div>)}
            </div>}
            {remaining !== null && <button type="button" onClick={() => setShowClock(!showClock)}>
              {showClock ? "Hide countdown" : "Show countdown"}
            </button>}
          </>}
        </div>
        <p>Completely free. No experience necessary.</p>
        <ChristmasMotionToggle />
      </div>
    </section>
  );
}
