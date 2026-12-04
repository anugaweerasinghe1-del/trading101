import { beginArena, roundMoney, scenarioById, type ArenaDecision, type ArenaStored } from "./practiceArena";

// Opening a link never replaces or persists a learner's saved session.
export function arenaLinkSession(stored: ArenaStored, requestedId: string | null) {
  if (stored.active) return stored.active;
  const scenario = scenarioById(requestedId ?? "");
  return scenario ? beginArena(scenario.id) : null;
}

export function arenaDecisionReconciliation(decision: ArenaDecision) {
  const priceEffect = roundMoney(decision.holdingAfter * (decision.nextPrice - decision.price));
  return {
    startingTotal: roundMoney(decision.markedEquity + decision.fee - priceEffect),
    fee: decision.fee,
    priceEffect,
    resultingTotal: decision.markedEquity,
  };
}
