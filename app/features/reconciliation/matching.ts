import type { BankTransaction, LedgerEntry } from "~/types/treasury";

function daysBetween(a: string, b: string) {
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  return Math.abs(ta - tb) / (24 * 60 * 60 * 1000);
}

export function scoreCandidate(
  tx: BankTransaction,
  led: LedgerEntry,
  tolerance: number
) {
  if (tx.currency !== led.currency) return -Infinity;

  const amountDiff = Math.abs(Math.abs(tx.amount) - Math.abs(led.amount));
  const dateDiff = daysBetween(tx.date, led.date);

  const amountScore =
    amountDiff <= tolerance ? 60 - (amountDiff / Math.max(tolerance, 1)) * 40 : 0;

  const dateScore =
    dateDiff <= 7 ? 40 - (dateDiff / 7) * 30 : 0;

  return amountScore + dateScore;
}

export function topCandidates(
  tx: BankTransaction,
  ledger: LedgerEntry[],
  tolerance: number,
  limit = 5
) {
  return ledger
    .map((led) => ({ led, score: scoreCandidate(tx, led, tolerance) }))
    .filter((x) => Number.isFinite(x.score) && x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
