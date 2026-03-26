import * as React from "react";
import { useBankTransactions } from "~/lib/queries";
import { useCrossFilter } from "~/state/cross-filter";
import { saveJson, loadJson } from "~/lib/storage";
import type { BankTransaction } from "~/types/treasury";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";

const LS_RECONCILED = "bo_reconciled_tx_ids_v1";

export function TransactionModal() {
  const { data } = useBankTransactions();
  const { selectedTransactionId, selectTransaction } = useCrossFilter();

  const [reconciledIds, setReconciledIds] = React.useState<string[]>(() =>
    typeof window === "undefined" ? [] : loadJson(LS_RECONCILED, [])
  );

  const tx = React.useMemo(() => {
    if (!data || !selectedTransactionId) return null;
    return (data as BankTransaction[]).find(
      (t) => t.id === selectedTransactionId
    ) ?? null;
  }, [data, selectedTransactionId]);

  const open = Boolean(tx);

  const close = () => selectTransaction(null);

  const markReconciled = () => {
    if (!tx) return;
    const next = Array.from(new Set([...reconciledIds, tx.id]));
    setReconciledIds(next);
    saveJson(LS_RECONCILED, next);
  };

  if (!tx) return null;

  const isReconciled = reconciledIds.includes(tx.id);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && close()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Transaction details</DialogTitle>
          <DialogDescription>
            {tx.id}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <Field label="Date" value={tx.date} />
          <Field label="Account" value={tx.account} />
          <Field label="Currency" value={tx.currency} />
          <Field label="Amount" value={`${tx.amount}`} />
          <Field label="Counterparty" value={tx.counterparty ?? "—"} />
          <Field label="Memo" value={tx.memo ?? "—"} />
        </div>

        <DialogFooter className="mt-6 flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Status: {isReconciled ? "Reconciled" : "Unreconciled"}
          </div>

          <Button onClick={markReconciled} disabled={isReconciled}>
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
