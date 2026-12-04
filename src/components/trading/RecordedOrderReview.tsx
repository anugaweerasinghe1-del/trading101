import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

interface RecordedOrderReviewProps {
  tradeId: string;
  side: "buy" | "sell";
  onDismiss: () => void;
}

export function RecordedOrderReview({ tradeId, side, onDismiss }: RecordedOrderReviewProps) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (link.current?.getClientRects().length) link.current.focus({ preventScroll: true });
  }, [tradeId]);
  return (
    <section aria-label="Recorded BTC order" className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3">
      <p role="status" className="text-sm">Your virtual BTC {side} was recorded. Review its price and fees.</p>
      <Link ref={link} to="/learn/trade-review" state={{ tradeId }}
        className="flex min-h-11 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        Understand my trade
      </Link>
      <button type="button" onClick={onDismiss} className="min-h-11 w-full rounded-lg text-sm text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Continue practice</button>
    </section>
  );
}
