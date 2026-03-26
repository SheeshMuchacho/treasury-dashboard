import * as React from "react"
import { useBankTransactions, useLedgerEntries } from "~/lib/queries"
import { loadJson, saveJson } from "~/lib/storage"
import type { BankTransaction, LedgerEntry, MatchPair } from "~/types/treasury"
import { topCandidates } from "../matching"
import { inRange, type DateRange } from "../../../lib/dates"
import { toast } from "sonner"

const LS_MATCHES = "bo_matches_v1"

export function useReconciliationState() {
  const { data: txsRaw, isLoading: txLoading } = useBankTransactions()
  const { data: ledRaw, isLoading: ledLoading } = useLedgerEntries()

  const [bankSearch, setBankSearch] = React.useState("")
  const [ledgerSearch, setLedgerSearch] = React.useState("")
  const [tolerance, setTolerance] = React.useState<number>(50)
  const [dateRange, setDateRange] = React.useState<DateRange | null>(null)

  const [selectedTransactionId, setSelectedTransactionId] = React.useState<string | null>(null)
  const [selectedLedgerId, setSelectedLedgerId] = React.useState<string | null>(null)

  const ledgerRowRefs = React.useRef<Record<string, HTMLTableRowElement | null>>({})
  const [flashLedgerId, setFlashLedgerId] = React.useState<string | null>(null)

  const clearSelection = React.useCallback(() => {
    setSelectedTransactionId(null)
    setSelectedLedgerId(null)

    toast.dismiss() 
  }, [])

  const clearDateRange = React.useCallback(() => {
    setDateRange(null)

    toast.success("Date filter cleared", {
      description: "Showing all available records",
    })
  }, [])

  const [matches, setMatches] = React.useState<MatchPair[]>(() =>
    typeof window === "undefined" ? [] : loadJson(LS_MATCHES, []),
  )

  const txs = React.useMemo<BankTransaction[]>(() => (txsRaw ?? []) as BankTransaction[], [txsRaw])
  const ledger = React.useMemo<LedgerEntry[]>(() => (ledRaw ?? []) as LedgerEntry[], [ledRaw])

  const matchedBankIds = React.useMemo(() => new Set(matches.map((m) => m.bankId)), [matches])
  const matchedLedgerIds = React.useMemo(() => new Set(matches.map((m) => m.ledgerId)), [matches])

  const bankSearchNormalized = React.useMemo(() => bankSearch.trim().toLowerCase(), [bankSearch])
  const ledgerSearchNormalized = React.useMemo(() => ledgerSearch.trim().toLowerCase(), [ledgerSearch])

  const filteredTxs = React.useMemo(() => {
    const s = bankSearchNormalized
    return txs.filter((t) => {
      if (dateRange && !inRange(t.date, dateRange.from, dateRange.to)) return false
      if (!s) return true

      const hay = `${t.counterparty ?? ""} ${t.memo ?? ""} ${t.account ?? ""}`.toLowerCase()
      return hay.includes(s) || t.id.toLowerCase().includes(s)
    })
  }, [txs, bankSearchNormalized, dateRange])

  const filteredLedger = React.useMemo(() => {
    const s = ledgerSearchNormalized
    return ledger.filter((l) => {
      if (dateRange && !inRange(l.date, dateRange.from, dateRange.to)) return false
      if (!s) return true

      const hay = `${l.account ?? ""} ${l.reference ?? ""}`.toLowerCase()
      return hay.includes(s) || l.id.toLowerCase().includes(s)
    })
  }, [ledger, ledgerSearchNormalized, dateRange])

  const selectedTx = React.useMemo(
    () => filteredTxs.find((t) => t.id === selectedTransactionId) ?? null,
    [filteredTxs, selectedTransactionId],
  )

  const selectedLedger = React.useMemo(
    () => filteredLedger.find((l) => l.id === selectedLedgerId) ?? null,
    [filteredLedger, selectedLedgerId],
  )

  const candidates = React.useMemo(() => {
    if (!selectedTx) return []
    const pool = filteredLedger.filter((l) => !matchedLedgerIds.has(l.id))
    return topCandidates(selectedTx, pool, tolerance, 6)
  }, [selectedTx, filteredLedger, tolerance, matchedLedgerIds])

  React.useEffect(() => {
    if (!selectedTx) return
    if (!candidates.length) return

    const bestId = candidates[0].led.id
    setSelectedLedgerId((prev) => prev ?? bestId)

    const el = ledgerRowRefs.current[bestId]
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" })
      setFlashLedgerId(bestId)
      window.setTimeout(() => setFlashLedgerId(null), 900)
    }
  }, [selectedTx, candidates])

  const doMatch = React.useCallback(() => {
    if (!selectedTransactionId || !selectedLedgerId) return

    const next: MatchPair[] = [
      ...matches,
      {
        bankId: selectedTransactionId,
        ledgerId: selectedLedgerId,
        matchedAt: new Date().toISOString(),
      },
    ]

    setMatches(next)
    saveJson(LS_MATCHES, next)
    clearSelection()

    toast.success("Matched successfully", {
      description: "Bank transaction linked to ledger entry",
    })
  }, [selectedTransactionId, selectedLedgerId, matches, clearSelection])

  const undoMatch = React.useCallback(
    (bankId: string) => {
      const next = matches.filter((m) => m.bankId !== bankId)
      setMatches(next)
      saveJson(LS_MATCHES, next)

      toast.success("Match removed", {
        description: "The transaction is now open again",
      })
    },
    [matches],
  )

  const selectTransaction = React.useCallback((bankId: string) => {
    setSelectedTransactionId(bankId)
    setSelectedLedgerId(null)
  }, [])

  const setLedgerRowRef = React.useCallback((id: string, node: HTMLTableRowElement | null) => {
    ledgerRowRefs.current[id] = node
  }, [])

  return {
    txLoading,
    ledLoading,

    bankSearch,
    setBankSearch,
    ledgerSearch,
    setLedgerSearch,

    tolerance,
    setTolerance,

    dateRange,
    setDateRange,
    clearDateRange,

    matches,
    matchedBankIds,
    matchedLedgerIds,

    filteredTxs,
    filteredLedger,

    selectedTransactionId,
    setSelectedTransactionId,
    selectedLedgerId,
    setSelectedLedgerId,

    selectedTx,
    selectedLedger,

    candidates,

    flashLedgerId,
    setLedgerRowRef,

    selectTransaction,
    clearSelection,
    doMatch,
    undoMatch,
  }
}
