export type DrawdownRecovery =
  | { ok: true; drawdown: number; recovery: number | null }
  | { ok: false; reason: string };

/** Two hypothetical balances, without contributions or withdrawals. */
export function calculateDrawdownRecovery(peak: number, remaining: number): DrawdownRecovery {
  if (!Number.isFinite(peak) || !Number.isFinite(remaining) || peak <= 0 || remaining < 0) {
    return { ok: false, reason: "Enter a peak above zero and a remaining balance of zero or more." };
  }
  if (remaining > peak) {
    return { ok: false, reason: "The remaining balance must be no higher than the previous peak." };
  }
  const drawdown = ((peak - remaining) / peak) * 100;
  const recovery = remaining === 0 ? null : ((peak - remaining) / remaining) * 100;
  if (!Number.isFinite(drawdown) || (recovery !== null && !Number.isFinite(recovery))) {
    return { ok: false, reason: "These values exceed the calculator's numeric range. Try less extreme balances." };
  }
  return { ok: true, drawdown, recovery };
}
