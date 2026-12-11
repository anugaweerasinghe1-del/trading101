import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./ChristmasEntry.css";

const dismissalKey = "tradehq.christmas.2026.entry.dismissed";
let dismissedThisVisit = false;

export function ChristmasEntry() {
  const { pathname } = useLocation();
  const link = useRef<HTMLAnchorElement>(null);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return dismissedThisVisit || window.localStorage.getItem(dismissalKey) === "1";
    } catch {
      return dismissedThisVisit;
    }
  });

  if (/^\/christmas\/?$/i.test(pathname)) return null;

  function dismiss() {
    dismissedThisVisit = true;
    try {
      window.localStorage.setItem(dismissalKey, "1");
    } catch {
      // Keep the preference in memory when browser storage is unavailable.
    }
    setDismissed(true);
    link.current?.focus({ preventScroll: true });
  }

  return (
    <aside className="christmas-entry" onKeyDown={(event) => {
      if (event.key === "Escape" && !dismissed && window.matchMedia("(min-width: 768px) and (min-height: 440px)").matches) {
        event.preventDefault();
        dismiss();
      }
    }} data-dismissed={dismissed} aria-label="Christmas Market Mystery">
      <Link ref={link} className="christmas-entry__link" to="/christmas" aria-label="Discover the free Christmas Market Mystery 2026">
        <img src="/christmas-media/gift.webp" width="56" height="56" alt="" />
        <span className="christmas-entry__copy">
          <span className="christmas-entry__edition">Christmas Market Mystery 2026</span>
          <strong>Something magical is coming.</strong>
          <span>This Christmas, look beyond the lights.</span>
          <span className="christmas-entry__cta">Discover what's coming <span aria-hidden="true">→</span> · Free</span>
        </span>
      </Link>
      {!dismissed && <button type="button" className="christmas-entry__close" aria-label="Collapse Christmas invitation" onClick={dismiss}>×</button>}
    </aside>
  );
}
