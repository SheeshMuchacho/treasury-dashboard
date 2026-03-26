import * as React from "react"
import { toast } from "sonner"
import { Filter } from "lucide-react"

import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { cn } from "~/lib/utils"

import { TableShell } from "~/components/ui/table/table-shell"
import { SortTh } from "~/components/ui/table/sort-th"
import { TablePagination } from "~/components/ui/table/table-pagination"
import { TableSkeleton } from "~/components/ui/skeleton/table-skeleton"

type InvoiceStatus = "open" | "paid"

export type Invoice = {
  id: string
  type: "receivable" | "payable"
  date: string
  dueDate: string
  counterparty: string
  currency: string
  amount: number
  status: InvoiceStatus
  reference?: string
}

type SortDir = "asc" | "desc"
type SortKey = "date" | "dueDate" | "counterparty" | "amount" | "status" | "type"
type SortState = { key: SortKey; dir: SortDir }

function formatMoney(v: number) {
  return v.toLocaleString()
}

function toggleSort(prev: SortState, key: SortKey): SortState {
  if (prev.key !== key) return { key, dir: "desc" }
  return { key, dir: prev.dir === "desc" ? "asc" : "desc" }
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(aIso: string, bIso: string) {
  const a = new Date(aIso).getTime()
  const b = new Date(bIso).getTime()
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  return Math.ceil((b - a) / (24 * 60 * 60 * 1000))
}

export function InvoicesTable({
  loading,
  invoices,
}: {
  loading: boolean
  invoices: Invoice[]
}) {
  const [search, setSearch] = React.useState("")
  const [sort, setSort] = React.useState<SortState>({ key: "date", dir: "desc" })

  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const [statusFilter, setStatusFilter] = React.useState<"all" | InvoiceStatus>("all")
  const [typeFilter, setTypeFilter] = React.useState<"all" | Invoice["type"]>("all")
  const [statusById, setStatusById] = React.useState<Record<string, InvoiceStatus>>({})

  React.useEffect(() => {
    setPage(1)
  }, [search, sort, pageSize, statusFilter, typeFilter, invoices])

  const merged = React.useMemo(() => {
    return invoices.map((inv) => ({
      ...inv,
      status: statusById[inv.id] ?? inv.status,
    }))
  }, [invoices, statusById])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return merged.filter((i) => {
      if (statusFilter !== "all" && i.status !== statusFilter) return false
      if (typeFilter !== "all" && i.type !== typeFilter) return false

      if (!q) return true
      const hay = `${i.id} ${i.counterparty} ${i.reference ?? ""} ${i.currency} ${i.type} ${i.status} ${i.dueDate}`.toLowerCase()
      return hay.includes(q)
    })
  }, [merged, search, statusFilter, typeFilter])

  const sorted = React.useMemo(() => {
    const factor = sort.dir === "asc" ? 1 : -1
    return [...filtered].sort((a, b) => {
      let av: string | number = ""
      let bv: string | number = ""

      switch (sort.key) {
        case "date":
          av = a.date
          bv = b.date
          break
        case "dueDate":
          av = a.dueDate
          bv = b.dueDate
          break
        case "counterparty":
          av = a.counterparty
          bv = b.counterparty
          break
        case "amount":
          av = a.amount
          bv = b.amount
          break
        case "status":
          av = a.status
          bv = b.status
          break
        case "type":
          av = a.type
          bv = b.type
          break
      }

      if (typeof av === "number" && typeof bv === "number") return (av - bv) * factor
      return String(av).localeCompare(String(bv)) * factor
    })
  }, [filtered, sort])

  const total = sorted.length
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const paged = sorted.slice(start, end)

  const setPaid = (id: string, next: InvoiceStatus) => {
    setStatusById((prev) => ({ ...prev, [id]: next }))
    toast.success(next === "paid" ? "Marked as paid" : "Marked as open", {
      description: `Invoice ${id}`,
    })
  }

  const hasActiveFilters = statusFilter !== "all" || typeFilter !== "all"

  const filterSlot = (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="h-9 gap-2">
          <Filter className="h-4 w-4" />
          Filter
          {hasActiveFilters ? (
            <span className="ml-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-foreground">
              On
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-72 p-3">
        <div className="text-sm font-semibold">Filters</div>

        <div className="mt-3 space-y-4">
          <div>
            <div className="text-xs font-medium text-muted-foreground">Status</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["all", "open", "paid"] as const).map((v) => (
                <Button
                  key={v}
                  type="button"
                  variant={statusFilter === v ? "default" : "outline"}
                  className="h-8"
                  onClick={() => setStatusFilter(v)}
                >
                  {v === "all" ? "All" : v === "open" ? "Open" : "Paid"}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-muted-foreground">Type</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["all", "receivable", "payable"] as const).map((v) => (
                <Button
                  key={v}
                  type="button"
                  variant={typeFilter === v ? "default" : "outline"}
                  className="h-8"
                  onClick={() => setTypeFilter(v)}
                >
                  {v === "all" ? "All" : v === "receivable" ? "Receivable" : "Payable"}
                </Button>
              ))}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-8 w-full"
            disabled={!hasActiveFilters}
            onClick={() => {
              setStatusFilter("all")
              setTypeFilter("all")
              toast.success("Filters cleared")
            }}
          >
            Clear filters
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )

  return (
    <TableShell
      title="Invoice list"
      loading={loading}
      countLabel={`${total}`}
      search={search}
      setSearch={setSearch}
      searchPlaceholder="Search invoices"
      filterSlot={filterSlot}
      thead={
        <tr className="border-b">
          <SortTh label="Invoice date" active={sort.key === "date"} dir={sort.dir} onClick={() => setSort((p) => toggleSort(p, "date"))} />
          <SortTh label="Due date" active={sort.key === "dueDate"} dir={sort.dir} onClick={() => setSort((p) => toggleSort(p, "dueDate"))} />
          <SortTh label="Counterparty" active={sort.key === "counterparty"} dir={sort.dir} onClick={() => setSort((p) => toggleSort(p, "counterparty"))} />
          <SortTh label="Amount" active={sort.key === "amount"} dir={sort.dir} align="right" onClick={() => setSort((p) => toggleSort(p, "amount"))} />
          <th className="px-3 py-2 text-left font-medium">Currency</th>
          <SortTh label="Type" active={sort.key === "type"} dir={sort.dir} onClick={() => setSort((p) => toggleSort(p, "type"))} />
          <SortTh label="Status" active={sort.key === "status"} dir={sort.dir} align="right" onClick={() => setSort((p) => toggleSort(p, "status"))} />
        </tr>
      }
      tbody={
        loading ? (
          <TableSkeleton
            rowsCount={10}
            columns={7}
            rightAlignCols={[3, 6]}
            cellWidths={["w-24", "w-28", "w-44", "w-24", "w-14", "w-20", "w-20"]}
          />
        ) : paged.length ? (
          paged.map((i) => {
            const t = todayIso()
            const isOverdue = i.status === "open" && i.dueDate < t
            const daysLeft = daysBetween(t, i.dueDate)

            return (
              <tr key={i.id} className="border-b hover:bg-muted/30">
                <td className="px-3 py-2 whitespace-nowrap">{i.date}</td>

                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span>{i.dueDate}</span>
                    {isOverdue ? (
                      <Badge className="border-red-500/30 bg-red-500/15 text-red-500">Overdue</Badge>
                    ) : null}
                  </div>

                  {typeof daysLeft === "number" ? (
                    <div className={cn("mt-0.5 text-xs", isOverdue ? "text-red-500" : "text-muted-foreground")}>
                      {isOverdue ? `${Math.abs(daysLeft)} days late` : `${daysLeft} days left`}
                    </div>
                  ) : null}
                </td>

                <td className="px-3 py-2">
                  <div className="font-medium">{i.counterparty}</div>
                  <div className="truncate text-xs text-muted-foreground">{i.reference ?? ""}</div>
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-right font-semibold">{formatMoney(i.amount)}</td>
                <td className="px-3 py-2 whitespace-nowrap">{i.currency}</td>

                <td className="px-3 py-2 whitespace-nowrap">
                  <Badge variant="secondary">{i.type}</Badge>
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-right">
                  {i.status === "paid" ? (
                    <Button variant="secondary" size="sm" className="h-7" onClick={() => setPaid(i.id, "open")}>
                      Paid
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" className="h-7" onClick={() => setPaid(i.id, "paid")}>
                      Open
                    </Button>
                  )}
                </td>
              </tr>
            )
          })
        ) : (
          <tr>
            <td colSpan={7} className="px-3 py-10 text-center text-sm text-muted-foreground">
              No invoices found
            </td>
          </tr>
        )
      }
      footer={<div className="text-xs text-muted-foreground">Tip click the status button to toggle open and paid</div>}
      paginationSlot={
        !loading ? (
          <TablePagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        ) : null
      }
    />
  )
}
