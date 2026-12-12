import { useSyncExternalStore, type CSSProperties } from "react";
import "./ChristmasDecorations.css";

export function ChristmasBrandIcon({ className, alt = "TradeHQ" }: {
  className?: string;
  alt?: string;
}) {
  return <img className={className} src="/christmas-media/logo.webp" alt={alt}
    width={32} height={32} style={{ objectFit: "contain", flexShrink: 0 }} />;
}

function observeVisibility(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}

const motionPreference = "tradehq.christmas.2026.snow-off";
const motionEvent = "tradehq:christmas-motion";
let snowOffThisVisit = false;

function snowOff() {
  try { return localStorage.getItem(motionPreference) === "1"; }
  catch { return snowOffThisVisit; }
}

function observeMotion(update: () => void) {
  window.addEventListener(motionEvent, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(motionEvent, update);
    window.removeEventListener("storage", update);
  };
}

export function ChristmasMotionToggle() {
  const off = useSyncExternalStore(observeMotion, snowOff, () => false);
  return <button className="tradehq-christmas-motion-toggle" type="button" onClick={() => {
    snowOffThisVisit = !off;
    try { localStorage.setItem(motionPreference, snowOffThisVisit ? "1" : "0"); }
    catch { /* Preserve an in-memory preference. */ }
    window.dispatchEvent(new Event(motionEvent));
  }}>{off ? "Show snowfall" : "Hide snowfall"}</button>;
}

const particles = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 61 + 3) % 100}%`,
  opacity: 0.22 + (i * 3 % 7) * 0.055,
  "--size": `${1.4 + (i * 7 % 5) * 0.45}px`,
  "--drift": `${(i * 37 % 93) - 46}px`,
  animationDuration: `${13 + (i * 7 % 12)}s`,
  animationDelay: `-${(i * 7.73) % (13 + (i * 7 % 12))}s`,
}) as CSSProperties);

export function ChristmasSnow({ placement = "viewport" }: { placement?: "viewport" | "photo" } = {}) {
  const hidden = useSyncExternalStore(observeVisibility, () => document.hidden, () => true);
  const off = useSyncExternalStore(observeMotion, snowOff, () => false);
  if (off) return null;
  return <div className="tradehq-christmas-snow" aria-hidden="true" data-paused={hidden} data-placement={placement}>
    {particles.map((style, i) => <i key={i} style={style} />)}
  </div>;
}
