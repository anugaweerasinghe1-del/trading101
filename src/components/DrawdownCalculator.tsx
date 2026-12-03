import { useId, useState } from "react";
import { calculateDrawdownRecovery } from "@/lib/drawdownRecovery";

const percent = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });

export function DrawdownCalculator() {
  const id = useId();
  const [peak, setPeak] = useState("100000");
  const [remaining, setRemaining] = useState("80000");
  const result = calculateDrawdownRecovery(
    peak.trim() === "" ? NaN : Number(peak),
    remaining.trim() === "" ? NaN : Number(remaining),
  );

  return (
    <section className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-6" aria-labelledby={`${id}-title`} data-drawdown-calculator>
      <h2 id={`${id}-title`} className="text-lg font-bold">Try the drawdown and recovery calculator</h2>
      <p id={`${id}-scope`} className="text-sm leading-relaxed text-muted-foreground">
        Use two hypothetical balances in the same unit, with no deposits or withdrawals. This is arithmetic, not a forecast of returns or a trading target.
      </p>
      <fieldset className="grid gap-4 sm:grid-cols-2" aria-describedby={`${id}-scope ${id}-hint`}>
        <legend className="sr-only">Hypothetical balances</legend>
        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor={`${id}-peak`}>Previous peak</label>
          <input id={`${id}-peak`} data-drawdown-peak type="number" inputMode="decimal" min="0" step="any" value={peak} onChange={event => setPeak(event.target.value)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor={`${id}-remaining`}>Remaining balance</label>
          <input id={`${id}-remaining`} data-drawdown-remaining type="number" inputMode="decimal" min="0" step="any" value={remaining} onChange={event => setRemaining(event.target.value)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </div>
      </fieldset>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">Use plain numbers without commas. Percentages below are rounded to two decimal places.</p>
      <div role="status" aria-live="polite" aria-atomic="true" className="space-y-2 text-sm leading-relaxed" data-drawdown-result>
        {result.ok === true ? (
          <>
            <p><strong>Drawdown: {percent(result.drawdown)}%.</strong> The loss is measured against the previous peak.</p>
            <p>{result.recovery === null
              ? "At a zero balance, percentage growth alone cannot restore the peak. No finite recovery percentage is defined."
              : <><strong>Growth needed to regain the peak: {percent(result.recovery)}%.</strong> This uses the remaining balance as its starting point.</>}</p>
            <p>After a loss, the recovery starts from a smaller balance than the previous peak. Neither calculation predicts whether, when or how a balance will recover.</p>
          </>
        ) : <p>{result.reason}</p>}
      </div>
    </section>
  );
}
