import * as React from "react"
import { Card } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { WidgetSkeleton } from "~/components/ui/skeleton/widget-skeleton"
import { cn } from "~/lib/utils"
import { ChevronUp, ChevronDown } from "lucide-react"

import { useExchangeRates, useMarketIndicators, type FxRow } from "./queries/fx"
import { AppHeader } from "~/components/app-header"

function formatMoney(n: number, ccy: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: ccy }).format(n)
  } catch {
    return `${n.toLocaleString()} ${ccy}`
  }
}

function formatNumber(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 6 })
}

type SortDir = "asc" | "desc"
type FxSortKey = "ccy" | "rate" | "source"
type SortState = { key: FxSortKey; dir: SortDir } | null

function toggleSort(prev: SortState, key: FxSortKey): SortState {
  if (!prev || prev.key !== key) return { key, dir: "asc" }
  return { key, dir: prev.dir === "asc" ? "desc" : "asc" }
}

function SortTh({
  label,
  active,
  dir,
  onClick,
  align = "left",
}: {
  label: string
  active: boolean
  dir?: "asc" | "desc"
  onClick: () => void
  align?: "left" | "right"
}) {
  return (
    <th className={cn("px-3 py-2 font-medium", align === "right" ? "text-right" : "text-left")}>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex items-center gap-1 rounded px-1",
          "hover:bg-muted/40 cursor-pointer",
          active ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <span>{label}</span>
        {active ? (
          dir === "asc" ? (
            <ChevronUp className="h-3.5 w-3.5 opacity-70" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          )
        ) : (
          <ChevronUp className="h-3.5 w-3.5 opacity-0" />
        )}
      </button>
    </th>
  )
}

export default function FxPage() {
  const [base, setBase] = React.useState("USD")
  const [amount, setAmount] = React.useState("1000")
  const [q, setQ] = React.useState("")

  const amt = Number(amount) || 0

  const fx = useExchangeRates({ base })
  const market = useMarketIndicators()

  const filtered = React.useMemo(() => {
    const s = q.trim().toUpperCase()
    if (!s) return fx.rows
    return fx.rows.filter((r) => r.ccy.includes(s))
  }, [fx.rows, q])

  const [sort, setSort] = React.useState<SortState>({ key: "ccy", dir: "asc" })

  const sorted = React.useMemo(() => {
    if (!sort) return filtered
    const factor = sort.dir === "asc" ? 1 : -1

    return [...filtered].sort((a, b) => {
      if (sort.key === "ccy") return a.ccy.localeCompare(b.ccy) * factor
      if (sort.key === "source") return a.source.localeCompare(b.source) * factor
      return (a.rate - b.rate) * factor
    })
  }, [filtered, sort])

  const snap = fx.snapshot

  return (
    <div className="space-y-4">
        <AppHeader
            title="FX and Markets"
            rightSlot={
            <div className="flex flex-wrap items-center gap-3">
                <div className="w-full">
                    {snap?.date ? <span className="text-xs text-muted-foreground">Rates date {snap.date}</span> : null}
                </div>
            </div>
            }
        />

      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-3">
            <div className="text-xs font-medium text-muted-foreground">Base currency</div>
            <Input
              value={base}
              onChange={(e) => setBase(e.target.value.toUpperCase())}
              placeholder="USD"
              className="h-10"
            />
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-medium text-muted-foreground">Amount</div>
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className="h-10" />
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-medium text-muted-foreground">Search currency</div>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a code like EUR" className="h-10" />
          </div>

          <div className="md:col-span-2 flex items-end justify-end">
            <Button variant="outline" className="h-10" onClick={() => setQ("")}>
              Clear search
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold">Exchange rates</div>
            <Badge variant="secondary">{fx.isLoading ? "Loading" : `${sorted.length}`}</Badge>
          </div>

          {fx.isLoading ? (
            <div className="h-56">
              <WidgetSkeleton variant="table" />
            </div>
          ) : fx.error ? (
            <div className="text-sm text-muted-foreground">
              Failed to load FX data
            </div>
          ) : (
            <div className="max-h-110 overflow-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-background">
                  <tr className="border-b">
                    <SortTh
                      label="Currency"
                      active={sort?.key === "ccy"}
                      dir={sort?.dir}
                      onClick={() => setSort((p) => toggleSort(p, "ccy"))}
                    />
                    <SortTh
                      label="Rate"
                      align="right"
                      active={sort?.key === "rate"}
                      dir={sort?.dir}
                      onClick={() => setSort((p) => toggleSort(p, "rate"))}
                    />
                    <th className="px-3 py-2 text-right font-medium text-muted-foreground">Converted</th>
                    <SortTh
                      label="Source"
                      active={sort?.key === "source"}
                      dir={sort?.dir}
                      onClick={() => setSort((p) => toggleSort(p, "source"))}
                    />
                  </tr>
                </thead>

                <tbody>
                  {sorted.map((r: FxRow) => {
                    const converted = amt * r.rate
                    const sourceBadge = r.source === "api" ? "secondary" : "destructive"

                    return (
                      <tr key={r.ccy} className="border-b hover:bg-muted/30">
                        <td className="px-3 py-2 font-medium">{r.ccy}</td>
                        <td className="px-3 py-2 text-right font-semibold">{formatNumber(r.rate)}</td>
                        <td className="px-3 py-2 text-right text-xs text-muted-foreground">
                          {formatMoney(converted, r.ccy)}
                        </td>
                        <td className="px-3 py-2">
                          <Badge variant={sourceBadge}>{r.source.toUpperCase()}</Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-2 text-xs text-muted-foreground">
            Converted uses your entered amount in the base currency.
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold">Market indicators</div>
            <Badge variant="secondary">Mock</Badge>
          </div>

          {market.isLoading ? (
            <WidgetSkeleton variant="kpi" />
          ) : market.data ? (
            <div className="space-y-3">
              <div className="rounded-lg border bg-muted/10 p-3">
                <div className="text-xs text-muted-foreground">Top stock</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <div className="text-sm font-semibold">{market.data.stocks?.[0]?.symbol ?? "N A"}</div>
                  <div className="text-sm">{formatNumber(market.data.stocks?.[0]?.price ?? 0)}</div>
                </div>
                <div
                  className={cn(
                    "mt-1 text-xs",
                    (market.data.stocks?.[0]?.changePct ?? 0) >= 0 ? "text-emerald-500" : "text-red-500",
                  )}
                >
                  {(market.data.stocks?.[0]?.changePct ?? 0).toFixed(2)} percent
                </div>
              </div>

              <div className="rounded-lg border bg-muted/10 p-3">
                <div className="text-xs text-muted-foreground">Top crypto</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <div className="text-sm font-semibold">{market.data.crypto?.[0]?.symbol ?? "N A"}</div>
                  <div className="text-sm">{formatNumber(market.data.crypto?.[0]?.price ?? 0)}</div>
                </div>
                <div
                  className={cn(
                    "mt-1 text-xs",
                    (market.data.crypto?.[0]?.changePct ?? 0) >= 0 ? "text-emerald-500" : "text-red-500",
                  )}
                >
                  {(market.data.crypto?.[0]?.changePct ?? 0).toFixed(2)} percent
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">No market data</div>
          )}
        </Card>
      </div>
    </div>
  )
}
