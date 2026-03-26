import * as React from "react";
import { useBankTransactions } from "~/lib/queries";
import { useCrossFilter } from "~/state/cross-filter";
import type { BankTransaction } from "~/types/treasury";
import { cn } from "~/lib/utils";
import { WidgetSkeleton } from "../ui/skeleton/widget-skeleton";

function inRange(tx: BankTransaction, from: string, to: string) {
  const d = new Date(tx.date).getTime();
  return d >= new Date(from).getTime() && d <= new Date(to).getTime();
}

export function RecentTransactionsWidget() {
  const { data, isLoading, error } = useBankTransactions();
  const { dateRange, selectTransaction } = useCrossFilter();

  const rows = React.useMemo(() => {
    const all = data ?? [];
    const filtered = dateRange ? all.filter((t) => inRange(t, dateRange.from, dateRange.to)) : all;
    return filtered.slice(0, 8);
  }, [data, dateRange]);

  if (isLoading) return <WidgetSkeleton variant="table" />
  if (error) return <div className="text-sm text-red-500">Failed to load transactions</div>;

  if (rows.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        No transactions for this range
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {rows.map((t) => (
        <button
          key={t.id}
          onClick={() => selectTransaction(t.id)}
          className={cn(
            "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition",
            "hover:bg-accent"
          )}
        >
          <div className="min-w-0">
            <div className="truncate font-medium">{t.counterparty ?? "Unknown counterparty"}</div>
            <div className="text-xs text-muted-foreground">{t.date} • {t.account}</div>
          </div>
          <div className="ml-3 flex items-end gap-2">
            <div className={cn("font-semibold", t.amount < 0 ? "text-red-500" : "text-emerald-500")}>
              {t.amount.toLocaleString()} {t.currency}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
