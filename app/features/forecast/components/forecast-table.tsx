import * as React from "react"
import { TableShell } from "~/components/ui/table/table-shell"
import { SortTh } from "~/components/ui/table/sort-th"
import { TableSkeleton } from "~/components/ui/skeleton/table-skeleton"
import type { CashflowPoint } from "../lib/forecast-utils"
import { formatMoney } from "../lib/forecast-utils"
import { cn } from "~/lib/utils"

type SortDir = "asc" | "desc"
type SortKey = "date" | "value" | "delta"
type SortState = { key: SortKey; dir: SortDir }

function toggleSort(prev: SortState, key: SortKey): SortState {
  if (!prev || prev.key !== key) return { key, dir: "desc" }
  return { key, dir: prev.dir === "desc" ? "asc" : "desc" }
}

function buildRows(points: CashflowPoint[]) {
  return points.map((p, idx) => {
    const prev = idx > 0 ? points[idx - 1] : null
    const delta = prev ? p.value - prev.value : 0
    return { ...p, delta, idx }
  })
}

export function ForecastPointsTable({
  rows,
  loading = false,
  className,
}: {
  rows: CashflowPoint[]
  loading?: boolean
  className?: string
}) {
  const [sort, setSort] = React.useState<SortState>({ key: "date", dir: "desc" })

  const computed = React.useMemo(() => buildRows(rows), [rows])

  const sorted = React.useMemo(() => {
    const factor = sort.dir === "asc" ? 1 : -1

    return [...computed].sort((a, b) => {
      if (sort.key === "date") return a.date.localeCompare(b.date) * factor
      if (sort.key === "value") return (a.value - b.value) * factor
      return (a.delta - b.delta) * factor
    })
  }, [computed, sort])

  const lastUpdated = sorted.length ? sorted[sorted.length - 1]?.date : ""

  return (
    <TableShell
      className={className}
      title="Forecast points"
      countLabel={`${rows.length}`}
      loading={loading}
      thead={<tr className="border-b">
        <SortTh
          label="Date"
          active={sort.key === "date"}
          dir={sort.dir}
          onClick={() => setSort((p) => toggleSort(p, "date"))} />
        <SortTh
          label="Cash balance"
          active={sort.key === "value"}
          dir={sort.dir}
          align="right"
          onClick={() => setSort((p) => toggleSort(p, "value"))} />
        <SortTh
          label="Change"
          active={sort.key === "delta"}
          dir={sort.dir}
          align="right"
          onClick={() => setSort((p) => toggleSort(p, "delta"))} />
      </tr>}
      tbody={loading ? (
        <TableSkeleton
          rowsCount={10}
          columns={3}
          rightAlignCols={[1, 2]}
          cellWidths={["w-28", "w-28", "w-24"]} />
      ) : sorted.length ? (
        sorted.map((p) => {
          const good = p.delta > 0
          const bad = p.delta < 0

          return (
            <tr key={p.date} className="border-b">
              <td className="px-3 py-2 whitespace-nowrap">{p.date}</td>

              <td className="px-3 py-2 whitespace-nowrap text-right font-semibold">
                {formatMoney(p.value)}
              </td>

              <td
                className={cn(
                  "px-3 py-2 whitespace-nowrap text-right font-medium",
                  good && "text-emerald-500",
                  bad && "text-red-500",
                  !good && !bad && "text-muted-foreground"
                )}
              >
                {p.idx === 0 ? "—" : `${p.delta > 0 ? "+" : ""}${formatMoney(p.delta)}`}
              </td>
            </tr>
          )
        })
      ) : (
        <tr>
          <td colSpan={3} className="px-3 py-10 text-center text-sm text-muted-foreground">
            No points for this filter
          </td>
        </tr>
      )}
      footer={rows.length ? (
        <div className="text-xs text-muted-foreground">
          Latest point: <span className="font-medium text-foreground">{lastUpdated}</span>
        </div>
      ) : null} searchPlaceholder={""}    />
  )
}
