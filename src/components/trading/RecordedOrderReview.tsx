import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

interface RecordedOrderReviewProps {
  tradeId: string;
  symbol?: string;
  journey?: boolean;
  side: "buy" | "sell";
  onDismiss: () => void;
}

export function RecordedOrderReview({ tradeId, side, onDismiss, symbol = "BTC", journey = false }: RecordedOrderReviewProps) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (link.current?.getClientRects().length) link.current.focus({ preventScroll: true });
  }, [tradeId]);
  return (
    <section aria-label={`Recorded ${symbol} order`} className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3">
      <p role="status" className="text-sm">Your virtual {symbol} {side} was recorded. {journey ? "Return to your guide to review cash, holdings and fees." : "Review its price and fees."}</p>
      <Link ref={link} to={journey ? "/start#first-practice-lesson" : "/learn/trade-review"} state={journey ? undefined : { tradeId }}
        className="flex min-h-11 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        {journey ? "Review cash and holding" : "Understand my trade"}
      </Link>
      <button type="button" onClick={onDismiss} className="min-h-11 w-full rounded-lg text-sm text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{journey ? "Stay in simulator" : "Continue practice"}</button>
    </section>
  );
}
