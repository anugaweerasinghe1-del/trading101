import type { Portfolio } from "./types";

const closeTo = (a: number, b: number) =>
  Math.abs(a - b) <= 64 * Number.EPSILON * Math.max(Math.abs(a), Math.abs(b));

/**
 * Explain a recorded sell using fee-inclusive weighted-average accounting,
 * without writing anything. A partial sell uses only its share of buy costs.
 * Refuse incomplete/ambiguous histories rather than guessing the buy basis.
 */
export function getClosedTradeBreakdown(portfolio: Portfolio, tradeId = portfolio.trades[0]?.id) {
  const sale = portfolio.trades.find((trade) => trade.id === tradeId);
  if (sale?.type !== "sell") return null;

  const fills = portfolio.trades
    .filter((fill) => fill.assetId === sale.assetId)
    .map((fill) => ({ fill, time: new Date(fill.timestamp).getTime() }))
    .sort((a, b) => a.time - b.time);

  let quantity = 0, grossBasis = 0, buyFeeBasis = 0, previousTime = -Infinity;
  const ids = new Set<string>();
  let result: { priceMove: number; buyFee: number; sellFee: number; net: number; partial: boolean } | null = null;

  for (const { fill, time } of fills) {
    const gross = fill.price * fill.quantity;
    if (!Number.isFinite(time) || time <= previousTime || !fill.id || ids.has(fill.id) ||
        !Number.isFinite(gross) || gross <= 0 || fill.quantity <= 0 || fill.price <= 0 ||
        !Number.isFinite(fill.total) || fill.total <= 0) return null;
    previousTime = time;
    ids.add(fill.id);

    if (fill.type === "buy") {
      if (fill.total < gross) return null;
      quantity += fill.quantity;
      grossBasis += gross;
      buyFeeBasis += fill.total - gross;
      if (![quantity, grossBasis, buyFeeBasis].every(Number.isFinite)) return null;
    } else if (fill.type === "sell") {
      if (fill.total > gross || quantity <= 0 ||
          (fill.quantity > quantity && !closeTo(fill.quantity, quantity))) return null;
      const closesPosition = closeTo(fill.quantity, quantity);
      const remaining = closesPosition ? 0 : quantity - fill.quantity;
      const share = closesPosition ? 1 : fill.quantity / quantity;
      const matchedGross = grossBasis * share;
      const buyFee = buyFeeBasis * share;
      if (fill === sale) {
        result = { priceMove: closeTo(gross, matchedGross) ? 0 : gross - matchedGross, buyFee, sellFee: gross - fill.total,
          net: fill.total - (matchedGross + buyFee), partial: remaining > 0 };
      }
      quantity = remaining;
      grossBasis = closesPosition ? 0 : grossBasis - matchedGross;
      buyFeeBasis = closesPosition ? 0 : buyFeeBasis - buyFee;
    } else {
      return null;
    }
  }

  const positions = portfolio.positions.filter((position) => position.asset.id === sale.assetId);
  if (quantity === 0 ? positions.length !== 0 :
      positions.length !== 1 || !closeTo(positions[0].quantity, quantity) ||
      !closeTo(positions[0].avgPrice, (grossBasis + buyFeeBasis) / quantity)) return null;

  return result && [result.priceMove, result.net].every(Number.isFinite) ? result : null;
}


type ClosedTrade = NonNullable<ReturnType<typeof getClosedTradeBreakdown>>;

/** The server already records these separately; do not show a conflicting reconstruction. */
export function matchesRecordedSale(
  result: ClosedTrade,
  gross: number,
  sale?: { fee?: number | null; realized_pnl?: number | null },
) {
  if (sale?.fee == null || sale.realized_pnl == null) return false;
  const fee = Number(sale.fee), net = Number(sale.realized_pnl);
  const tolerance = 64 * Number.EPSILON * Math.max(gross, Math.abs(result.net), result.sellFee);
  return Number.isFinite(fee) && fee >= 0 && Number.isFinite(net) &&
    Math.abs(result.sellFee - fee) <= tolerance && Math.abs(result.net - net) <= tolerance;
}

/** Keep tiny fees visible, and prefer a precision where the displayed amounts balance. */
export function closedTradeDisplayDigits({ priceMove, buyFee, sellFee, net }: ClosedTrade) {
  const amounts = [priceMove, -buyFee, -sellFee, net];
  for (let digits = 2; digits < 6; digits++) {
    const rounded = amounts.map(value => Math.sign(value) * Math.round(Math.abs(value) * 10 ** digits));
    if (rounded[0] + rounded[1] + rounded[2] === rounded[3] &&
        rounded.every((value, i) => value !== 0 || amounts[i] === 0)) return digits;
  }
  return 6;
}
