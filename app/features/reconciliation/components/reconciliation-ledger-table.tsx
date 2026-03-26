import * as React from "react"
import { cn } from "~/lib/utils"
import type { BankTransaction, LedgerEntry } from "~/types/treasury"
import { TableShell } from "~/components/ui/table/table-shell"
import { SortTh } from "~/components/ui/table/sort-th"
import { TableSkeleton } from "~/components/ui/skeleton/table-skeleton"

type Candidate = {
  led: LedgerEntry
  score: number
}

type Props = {
  ledLoading: boolean
  rows: LedgerEntry[]
  selectedId: string | null
  matchedIds: Set<string>
  onSelect: (ledgerId: string) => void

  flashId: string | null
  rowRef: (id: string, node: HTMLTableRowElement | null) => void

  selectedTx: BankTransaction | null
  candidates: Candidate[]

  search: string
  setSearch: (v: string) => void
}

type SortDir = "asc" | "desc"
type LedSortKey = "date" | "account" | "amount" | "ref"
type SortState = { key: LedSortKey; dir: SortDir } | null

function toggleSort(prev: SortState, key: LedSortKey): SortState {
  if (!prev || prev.key !== key) return { key, dir: "desc" }
  return { key, dir: prev.dir === "desc" ? "asc" : "desc" }
}

export function LedgerTable({
  ledLoading,
  rows,
  selectedId,
  matchedIds,
  onSelect,
  flashId,
  rowRef,
  selectedTx,
  candidates,
  search,
  setSearch,
}: Props) {
  const [sort, setSort] = React.useState<SortState>({ key: "date", dir: "desc" })

  const sortedRows = React.useMemo(() => {
    if (!sort) return rows
    const factor = sort.dir === "asc" ? 1 : -1

    return [...rows].sort((a, b) => {
      let av: string | number = ""
      let bv: string | number = ""

      switch (sort.key) {
        case "date":
          av = a.date
          bv = b.date
          break
        case "account":
          av = a.account ?? ""
          bv = b.account ?? ""
          break
        case "amount":
          av = a.amount
          bv = b.amount
          break
        case "ref":
          av = a.reference ?? ""
          bv = b.reference ?? ""
          break
      }

      if (typeof av === "number" && typeof bv === "number") return (av - bv) * factor
      return String(av).localeCompare(String(bv)) * factor
    })
  }, [rows, sort])

  return (
    <TableShell
      title="Ledger entries"
      loading={ledLoading}
      countLabel={`${rows.length}`}
      search={search}
      setSearch={setSearch}
      searchPlaceholder="Search ledger"
      thead={
        <tr className="border-b">
          <SortTh
            label="Date"
            active={sort?.key === "date"}
            dir={sort?.dir}
            onClick={() => setSort((p) => toggleSort(p, "date"))}
          />
          <SortTh
            label="Account"
            active={sort?.key === "account"}
            dir={sort?.dir}
            onClick={() => setSort((p) => toggleSort(p, "account"))}
          />
          <SortTh
            label="Amount"
            active={sort?.key === "amount"}
            dir={sort?.dir}
            align="right"
            onClick={() => setSort((p) => toggleSort(p, "amount"))}
          />
          <SortTh
            label="Ref"
            active={sort?.key === "ref"}
            dir={sort?.dir}
            onClick={() => setSort((p) => toggleSort(p, "ref"))}
          />
        </tr>
      }
      tbody={
        ledLoading ? (
          <TableSkeleton
            rowsCount={8}
            columns={4}
            rightAlignCols={[2]}
            cellWidths={["w-20", "w-48", "w-24", "w-24"]}
          />
        ) : sortedRows.length ? (
          sortedRows.map((l) => {
            const isSelected = l.id === selectedId
            const isMatched = matchedIds.has(l.id)

            return (
              <tr
                key={l.id}
                ref={(node) => rowRef(l.id, node)}
                className={cn(
                  "cursor-pointer border-b hover:bg-muted/30",
                  isSelected && "bg-muted/40",
                  isMatched && "opacity-60",
                  flashId === l.id && "ring-2 ring-primary/40 bg-primary/5",
                )}
                onClick={() => onSelect(l.id)}
              >
                <td className="px-3 py-2 whitespace-nowrap">{l.date}</td>
                <td className="px-3 py-2">
                  <div className="font-medium">{l.account}</div>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-right font-semibold">
                  {l.amount.toLocaleString()} {l.currency}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-xs text-muted-foreground">{l.reference}</td>
              </tr>
            )
          })
        ) : (
          <tr>
            <td colSpan={4} className="px-3 py-10 text-center text-sm text-muted-foreground">
              No ledger entries found
            </td>
          </tr>
        )
      }
      footer={
        selectedTx ? (
          <div className="rounded-lg border bg-muted/10 p-3">
            <div className="text-xs text-muted-foreground">Top candidates</div>
            <div className="mt-2 flex flex-col gap-2">
              {candidates.length ? (
                candidates.map((c) => (
                  <button
                    key={c.led.id}
                    onClick={() => onSelect(c.led.id)}
                    className={cn(
                      "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm hover:bg-accent",
                      c.led.id === selectedId && "bg-accent",
                    )}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{c.led.account}</div>
                      <div className="text-xs text-muted-foreground">
                        {c.led.date} • {c.led.reference}
                      </div>
                    </div>
                    <div className="ml-3 text-right">
                      <div className="font-semibold">
                        {c.led.amount.toLocaleString()} {c.led.currency}
                      </div>
                      <div className="text-xs text-muted-foreground">Score {Math.round(c.score)}</div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-sm text-muted-foreground">No candidates found</div>
              )}
            </div>
          </div>
        ) : null
      }
    />
  )
}
