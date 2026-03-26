import * as React from "react"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import type { BankTransaction } from "~/types/treasury"
import { cn } from "~/lib/utils"
import { Filter } from "lucide-react"
import { toast } from "sonner"

import { TableShell } from "~/components/ui/table/table-shell"
import { SortTh } from "~/components/ui/table/sort-th"
import { TableSkeleton } from "~/components/ui/skeleton/table-skeleton"
import { TablePagination } from "~/components/ui/table/table-pagination"

type Props = {
  txLoading: boolean
  rows: BankTransaction[]
  selectedId: string | null
  matchedIds: Set<string>
  onSelect: (bankId: string) => void
  onUndo: (bankId: string) => void

  search: string
  setSearch: (v: string) => void
}

type SortDir = "asc" | "desc"
type BankSortKey = "date" | "counterparty" | "amount" | "state"
type SortState = { key: BankSortKey; dir: SortDir } | null

type MatchFilter = "all" | "open" | "matched"
type AmountFilter = "all" | "inflow" | "outflow"

function toggleSort(prev: SortState, key: BankSortKey): SortState {
  if (!prev || prev.key !== key) return { key, dir: "desc" }
  return { key, dir: prev.dir === "desc" ? "asc" : "desc" }
}

export function BankTable({
  txLoading,
  rows,
  selectedId,
  matchedIds,
  onSelect,
  onUndo,
  search,
  setSearch,
}: Props) {
  const [sort, setSort] = React.useState<SortState>({ key: "date", dir: "desc" })

  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const [matchFilter, setMatchFilter] = React.useState<MatchFilter>("all")
  const [amountFilter, setAmountFilter] = React.useState<AmountFilter>("all")

  React.useEffect(() => {
    setPage(1)
  }, [search, sort, matchFilter, amountFilter])

  const filteredRows = React.useMemo(() => {
    const s = search.trim().toLowerCase()

    return rows.filter((t) => {
      const isMatched = matchedIds.has(t.id)

      if (matchFilter === "matched" && !isMatched) return false
      if (matchFilter === "open" && isMatched) return false

      if (amountFilter === "inflow" && !(t.amount > 0)) return false
      if (amountFilter === "outflow" && !(t.amount < 0)) return false

      if (!s) return true
      const hay = `${t.counterparty ?? ""} ${t.memo ?? ""} ${t.account ?? ""} ${t.id}`.toLowerCase()
      return hay.includes(s)
    })
  }, [rows, matchedIds, matchFilter, amountFilter, search])

  const sortedRows = React.useMemo(() => {
    if (!sort) return filteredRows
    const factor = sort.dir === "asc" ? 1 : -1

    return [...filteredRows].sort((a, b) => {
      let av: string | number = ""
      let bv: string | number = ""

      switch (sort.key) {
        case "date":
          av = a.date
          bv = b.date
          break
        case "counterparty":
          av = a.counterparty ?? ""
          bv = b.counterparty ?? ""
          break
        case "amount":
          av = a.amount
          bv = b.amount
          break
        case "state":
          av = matchedIds.has(a.id) ? 1 : 0
          bv = matchedIds.has(b.id) ? 1 : 0
          break
      }

      if (typeof av === "number" && typeof bv === "number") return (av - bv) * factor
      return String(av).localeCompare(String(bv)) * factor
    })
  }, [filteredRows, sort, matchedIds])

  const total = sortedRows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  const end = start + pageSize
  const pagedRows = sortedRows.slice(start, end)

  const hasActiveFilters = matchFilter !== "all" || amountFilter !== "all"

  const filterSlot = (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="h-9 gap-2">
          <Filter className="h-4 w-4" />
          {hasActiveFilters ? <Badge className="ml-1 h-5 px-2 text-xs">On</Badge> : null}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-72 p-3">
        <div className="text-sm font-semibold">Filters</div>

        <div className="mt-3 space-y-4">
          <div>
            <div className="text-xs font-medium text-muted-foreground">Match state</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["all", "open", "matched"] as MatchFilter[]).map((v) => (
                <Button
                  key={v}
                  type="button"
                  variant={matchFilter === v ? "default" : "outline"}
                  className="h-8"
                  onClick={() => setMatchFilter(v)}
                >
                  {v === "all" ? "All" : v === "open" ? "Open" : "Matched"}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-muted-foreground">Amount</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["all", "inflow", "outflow"] as AmountFilter[]).map((v) => (
                <Button
                  key={v}
                  type="button"
                  variant={amountFilter === v ? "default" : "outline"}
                  className="h-8"
                  onClick={() => setAmountFilter(v)}
                >
                  {v === "all" ? "All" : v === "inflow" ? "Inflow" : "Outflow"}
                </Button>
              ))}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-8 w-full"
            onClick={() => {
              setMatchFilter("all")
              setAmountFilter("all")
            }}
            disabled={!hasActiveFilters}
          >
            Clear filters
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )

  return (
    <TableShell
      title="Bank transactions"
      loading={txLoading}
      countLabel={`${rows.length}`}
      search={search}
      setSearch={setSearch}
      searchPlaceholder="Search bank"
      filterSlot={filterSlot}
      thead={
        <tr className="border-b">
          <SortTh
            label="Date"
            active={sort?.key === "date"}
            dir={sort?.dir}
            onClick={() => setSort((p) => toggleSort(p, "date"))}
          />
          <SortTh
            label="Counterparty"
            active={sort?.key === "counterparty"}
            dir={sort?.dir}
            onClick={() => setSort((p) => toggleSort(p, "counterparty"))}
          />
          <SortTh
            label="Amount"
            active={sort?.key === "amount"}
            dir={sort?.dir}
            align="right"
            onClick={() => setSort((p) => toggleSort(p, "amount"))}
          />
          <SortTh
            label="State"
            active={sort?.key === "state"}
            dir={sort?.dir}
            onClick={() => setSort((p) => toggleSort(p, "state"))}
          />
        </tr>
      }
      tbody={
        txLoading ? (
          <TableSkeleton
            rowsCount={8}
            columns={4}
            rightAlignCols={[2]}
            cellWidths={["w-20", "w-48", "w-24", "w-16"]}
          />
        ) : pagedRows.length ? (
          pagedRows.map((t) => {
            const isSelected = t.id === selectedId
            const isMatched = matchedIds.has(t.id)

            return (
              <tr
                key={t.id}
                className={cn(
                  "cursor-pointer border-b hover:bg-muted/30",
                  isSelected && "bg-muted/40",
                )}
                onClick={() => onSelect(t.id)}
              >
                <td className="px-3 py-2 whitespace-nowrap">{t.date}</td>
                <td className="px-3 py-2">
                  <div className="font-medium">{t.counterparty ?? "Unknown"}</div>
                  <div className="text-xs text-muted-foreground truncate">{t.memo ?? ""}</div>
                </td>
                <td
                  className={cn(
                    "px-3 py-2 whitespace-nowrap text-right font-semibold",
                    t.amount < 0 ? "text-red-500" : "text-emerald-500",
                  )}
                >
                  {t.amount.toLocaleString()} {t.currency}
                </td>
                <td className="px-3 py-2">
                  {isMatched ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onUndo(t.id)
                        toast.success("Match removed", { description: "Transaction is Open again" })
                      }}
                      className="inline-flex"
                      aria-label="Unmatch transaction"
                      title="Click to unmatch"
                    >
                      <Badge className="cursor-pointer select-none">Matched</Badge>
                    </button>
                  ) : (
                    <Badge variant="secondary">Open</Badge>
                  )}
                </td>
              </tr>
            )
          })
        ) : (
          <tr>
            <td colSpan={4} className="px-3 py-10 text-center text-sm text-muted-foreground">
              No bank transactions found
            </td>
          </tr>
        )
      }
      footer={
        !txLoading && selectedId && matchedIds.has(selectedId) ? (
          <Button variant="outline" onClick={() => onUndo(selectedId)}>
            Undo match
          </Button>
        ) : null
      }
      paginationSlot={
        !txLoading ? (
          <TablePagination
            page={safePage}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n)
              setPage(1)
            }}
          />
        ) : null
      }
    />
  )
}
