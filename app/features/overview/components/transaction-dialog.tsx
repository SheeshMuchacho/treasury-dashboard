import * as React from "react";
import { useBankTransactions } from "~/lib/queries";
import { useCrossFilter } from "~/state/cross-filter";
import { loadJson, saveJson } from "~/lib/storage";
import type { BankTransaction } from "~/types/treasury";
import { Button } from "~/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";

const LS_RECONCILED = "bo_reconciled_tx_ids_v1";

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString()} ${currency}`;
  }
}

export function TransactionDialog() {
  const { data } = useBankTransactions();
  const { selectedTransactionId, selectTransaction } = useCrossFilter();

  const [reconciledIds, setReconciledIds] = React.useState<string[]>(() =>
    typeof window === "undefined" ? [] : loadJson(LS_RECONCILED, [])
  );

  const tx = React.useMemo(() => {
    if (!data || !selectedTransactionId) return null;
    return (data as BankTransaction[]).find((t) => t.id === selectedTransactionId) ?? null;
  }, [data, selectedTransactionId]);

  const open = Boolean(tx);

  const onOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) selectTransaction(null);
  };

  const isReconciled = tx ? reconciledIds.includes(tx.id) : false;

  const markReconciled = () => {
    if (!tx) return;
    const next = Array.from(new Set([...reconciledIds, tx.id]));
    setReconciledIds(next);
    saveJson(LS_RECONCILED, next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Transaction details</DialogTitle>
          <DialogDescription className="truncate">
            {tx?.id ?? ""}
          </DialogDescription>
        </DialogHeader>

        {tx ? (
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <Field label="Date" value={tx.date} />
            <Field label="Account" value={tx.account} />
            <Field label="Counterparty" value={tx.counterparty ?? "—"} />
            <Field label="Amount" value={formatMoney(tx.amount, tx.currency)} />
            <Field label="Currency" value={tx.currency} />
            <Field label="Memo" value={tx.memo ?? "—"} />
          </div>
        ) : null}

        <DialogFooter className="mt-6 flex w-full items-center justify-between gap-4 sm:justify-between">
          <div className="text-xs text-muted-foreground">
            Status: {isReconciled ? "Reconciled" : "Unreconciled"}
          </div>

          <Button onClick={markReconciled} disabled={!tx || isReconciled}>
            {isReconciled ? "Reconciled" : "Mark as reconciled"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/20 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}
