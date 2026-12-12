import { useEffect, useState, type ReactNode } from "react";
import { christmasSeason } from "@/lib/christmasSeason";
import { ChristmasMotionToggle, ChristmasSnow } from "./ChristmasDecorations";
import { ChristmasYouTubeInvitation } from "./ChristmasYouTubeInvitation";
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
      <div className="christmas-mystery-layout">
        <div className="christmas-mystery-copy">
          <p className="christmas-mystery-kicker"><span aria-hidden="true">✦</span> A TradeHQ Christmas Special</p>
          <h1 id="christmas-mystery-title"><span>Christmas</span>{" "}<span>Market Mystery</span></h1>
          <p className="christmas-mystery-deck">This Christmas, look beyond the lights.</p>
          <div className="christmas-mystery-gate">
            <p role="status">{remaining === 0 ? "The investigation is still being prepared. Please check back soon." : ""}</p>
            {remaining !== 0 && <>
              {showClock && <>
                <p className="christmas-mystery-timer-label">The countdown</p>
                <div role="timer" aria-label="Time until the investigation" className="christmas-mystery-clock">
                  {units.map((unit, index) => <div key={unit}>
                    <strong>{remaining === null ? "––" : String(values[index]).padStart(2, "0")}</strong>{" "}{unit}
                  </div>)}
                </div>
              </>}
              <p><time dateTime={launch}>14 December 2026 · 12:00 a.m. Sri Lanka time</time></p>
            </>}
          </div>
          <p className="christmas-mystery-note">Free to play · No experience needed</p>
          <div className="christmas-mystery-controls">
            {remaining !== null && remaining !== 0 && <button type="button" onClick={() => setShowClock((visible) => !visible)}>
              {showClock ? "Hide countdown" : "Show countdown"}
            </button>}
            <ChristmasMotionToggle />
          </div>
        </div>
        <figure className="christmas-mystery-figure">
          <div className="christmas-mystery-scene">
            <img className="christmas-mystery-photo" src="/christmas-media/market.webp" width={1536} height={1024}
              alt="An outdoor Christmas market lit by rows of warm lights" fetchPriority="high" />
            <ChristmasSnow placement="photo" />
          </div>
          <figcaption>Winter market · Photo: <a href="https://www.pexels.com/photo/a-christmas-market-at-night-10563400/">Kirill Lazarev</a></figcaption>
        </figure>
      </div>
      <div className="mx-auto mt-5 max-w-[82rem] max-md:max-w-[35rem] sm:mt-7">
        <ChristmasYouTubeInvitation placement="countdown" />
      </div>
    </section>
  );
}
