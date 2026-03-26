import { Card } from "~/components/ui/card"
import { Button } from "~/components/ui/button"
import type { BankTransaction, LedgerEntry } from "~/types/treasury"
import { cn } from "~/lib/utils"

type Props = {
  selectedTx: BankTransaction | null
  selectedLedger: LedgerEntry | null

  selectedTransactionId: string | null
  selectedLedgerId: string | null

  matchedBankIds: Set<string>

  matchesCount: number

  doMatch: () => void
  clearSelection: () => void
}

export function MatchReview({
  selectedTx,
  selectedLedger,
  selectedTransactionId,
  selectedLedgerId,
  matchedBankIds,
  matchesCount,
  doMatch,
  clearSelection,
}: Props) {
  return (
    <Card className="p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="text-sm font-semibold">Match review</div>

        <div className="flex items-center gap-2 rounded-lg border bg-muted/20 px-3 py-1.5 text-xs">
          <span className="text-muted-foreground">Total matches</span>
          <span className="font-medium">{matchesCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="rounded-lg border bg-muted/10 p-3">
          <div className="text-xs text-muted-foreground">Selected bank transaction</div>
          {selectedTx ? (
            <div className="mt-2 text-sm">
              <div className="font-medium">{selectedTx.counterparty ?? "Unknown"}</div>
              <div className="text-xs text-muted-foreground">
                {selectedTx.date} • {selectedTx.account}
              </div>
              <div
                className={cn(
                  "mt-2 font-semibold",
                  selectedTx.amount < 0 ? "text-red-500" : "text-emerald-500",
                )}
              >
                {selectedTx.amount.toLocaleString()} {selectedTx.currency}
              </div>
            </div>
          ) : (
            <div className="mt-2 text-sm text-muted-foreground">Select a bank row</div>
          )}
        </div>

        <div className="rounded-lg border bg-muted/10 p-3">
          <div className="text-xs text-muted-foreground">Selected ledger entry</div>
          {selectedLedger ? (
            <div className="mt-2 text-sm">
              <div className="font-medium">{selectedLedger.account}</div>
              <div className="text-xs text-muted-foreground">
                {selectedLedger.date} • {selectedLedger.reference}
              </div>
              <div className="mt-2 font-semibold">
                {selectedLedger.amount.toLocaleString()} {selectedLedger.currency}
              </div>
            </div>
          ) : (
            <div className="mt-2 text-sm text-muted-foreground">Select a ledger row</div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          onClick={doMatch}
          disabled={!selectedTransactionId || !selectedLedgerId || matchedBankIds.has(selectedTransactionId)}
        >
          Match
        </Button>

        <Button
          variant="outline"
          onClick={clearSelection}
          disabled={!selectedTransactionId && !selectedLedgerId}
        >
          Clear selection
        </Button>
      </div>
    </Card>
  )
}
