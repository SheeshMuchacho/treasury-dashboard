import type { BankTransaction } from "~/types/treasury";

function toTime(dateStr: string): number {
  return new Date(dateStr).getTime();
}

function sumAmount(txs: BankTransaction[]): number {
  return txs.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
}

export function calc7DayBurn(txs: BankTransaction[], now = new Date()): number {
  const end = now.getTime();
  const start = end - 7 * 24 * 60 * 60 * 1000;

  const window = txs.filter((t) => {
    const d = toTime(t.date);
    return d >= start && d <= end;
  });

  const net = sumAmount(window);

  // burn should represent outflow magnitude
  // if net is negative, burn is positive number
  // if net is positive, burn is 0 (not burning)
  return net < 0 ? Math.abs(net) : 0;
}

export function calc30DayInflow(txs: BankTransaction[], now = new Date()): number {
  const end = now.getTime();
  const start = end - 30 * 24 * 60 * 60 * 1000;

  const window = txs.filter((t) => {
    const d = toTime(t.date);
    return d >= start && d <= end;
  });

  return window.reduce((acc, t) => {
    const amt = Number(t.amount) || 0;
    return amt > 0 ? acc + amt : acc;
  }, 0);
}

export function calcTotalCashSimple(txs: BankTransaction[]): number {
  // Simple approach: sum all transaction amounts.
  // In real treasury this would be "latest balance per account",
  // but we do not have explicit balances in the mock file.
  return sumAmount(txs);
}
