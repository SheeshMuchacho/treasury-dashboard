import { useReconciliationState } from "./hooks/use-reconciliation-state"
import { ReconciliationFilters } from "./components/reconciliation-controls"
import { BankTable } from "./components/reconciliation-bank-table"
import { LedgerTable } from "./components/reconciliation-ledger-table"
import { MatchReview } from "./components/reconciliation-match-review"


export function ReconciliationPage() {
  const s = useReconciliationState()

  return (
    <div className="space-y-4">
      <ReconciliationFilters
        tolerance={s.tolerance}
        setTolerance={s.setTolerance}
        dateRange={s.dateRange}
        setDateRange={s.setDateRange}
        clearDateRange={s.clearDateRange}
        matchesCount={s.matches.length}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-4">
          <BankTable
            txLoading={s.txLoading}
            rows={s.filteredTxs}
            selectedId={s.selectedTransactionId}
            matchedIds={s.matchedBankIds}
            onSelect={s.selectTransaction}
            onUndo={s.undoMatch}
            search={s.bankSearch}
            setSearch={s.setBankSearch}
          />

        <MatchReview
          matchesCount={s.matches.length}
          selectedTx={s.selectedTx}
          selectedLedger={s.selectedLedger}
          selectedTransactionId={s.selectedTransactionId}
          selectedLedgerId={s.selectedLedgerId}
          matchedBankIds={s.matchedBankIds}
          doMatch={s.doMatch}
          clearSelection={s.clearSelection}
        />
        </div>

        <LedgerTable
          ledLoading={s.ledLoading}
          rows={s.filteredLedger}
          selectedId={s.selectedLedgerId}
          matchedIds={s.matchedLedgerIds}
          onSelect={s.setSelectedLedgerId}
          candidates={s.candidates}
          selectedTx={s.selectedTx}
          flashId={s.flashLedgerId}
          rowRef={s.setLedgerRowRef}
          search={s.ledgerSearch}
          setSearch={s.setLedgerSearch}
        />
      </div>
    </div>
  )
}
