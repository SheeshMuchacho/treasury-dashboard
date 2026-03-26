import * as React from "react"
import { Card } from "~/components/ui/card"
import { cn } from "~/lib/utils"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

import type { CashflowPoint, ScenarioKey } from "../lib/forecast-utils"
import { formatMoney } from "../lib/forecast-utils"

const SCENARIOS: Array<{ key: ScenarioKey; label: string }> = [
  { key: "baseline", label: "Baseline" },
  { key: "conservative", label: "Conservative" },
  { key: "aggressive", label: "Aggressive" },
]

const QUICK_RANGES = [
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "180D", days: 180 },
]

type Props = {
  series: CashflowPoint[]
  filtered: CashflowPoint[]

  scenario: ScenarioKey
  setScenario: (v: ScenarioKey) => void

  quickDays: number
  setQuickDays: (v: number) => void

  clearDates: () => void
  hasDates: boolean

  layoutKey?: string | number
}

export function ForecastChart({
  series,
  filtered,
  scenario,
  setScenario,
  quickDays,
  setQuickDays,
  clearDates,
  hasDates,
  layoutKey = "layout",
}: Props) {
  const [animationId, setAnimationId] = React.useState(0)

  React.useEffect(() => {
    // re trigger animation when the plotted dataset meaningfully changes
    setAnimationId((x) => x + 1)
  }, [scenario, quickDays, hasDates, filtered.length])

  return (
    <Card className="p-4 lg:col-span-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-lg border bg-muted/20 p-1">
          {SCENARIOS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setScenario(s.key)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition",
                scenario === s.key
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:bg-background/60",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {QUICK_RANGES.map((r) => {
            const active = !hasDates && quickDays === r.days
            return (
              <button
                key={r.days}
                type="button"
                onClick={() => {
                  setQuickDays(r.days)
                  clearDates()
                }}
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-medium transition",
                  active ? "bg-primary text-primary-foreground" : "bg-muted/40 hover:bg-muted",
                )}
              >
                {r.label}
              </button>
            )
          })}
        </div>
      </div>

      {!series.length ? (
        <div className="flex h-80 flex-col items-center justify-center rounded-lg border border-dashed border-muted-foreground/20 bg-muted/10 p-6 text-center">
          <div className="text-sm font-medium">No forecast data</div>
          <div className="mt-1 text-xs text-muted-foreground">
            Expected baseline conservative aggressive arrays in cashflow timeseries
          </div>
        </div>
      ) : (
        <div className="h-80">
          <ResponsiveContainer key={layoutKey} width="100%" height="100%">
            <LineChart data={filtered}>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickFormatter={(d: string) => d.slice(5)}
              />

              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => formatMoney(v)} />

              <Tooltip
                contentStyle={{
                  backgroundColor: "black",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 12,
                  boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                }}
                labelStyle={{
                  color: "hsl(var(--foreground))",
                  fontWeight: 600,
                  fontSize: 12,
                }}
                itemStyle={{
                  color: "hsl(var(--foreground))",
                  fontSize: 11,
                }}
                formatter={(value: number) => [formatMoney(value as number), "Cash"]}
                labelFormatter={(label: string) => `Date: ${label}`}
              />

              <Line
                type="monotone"
                dataKey="value"
                stroke="white"
                strokeWidth={2}
                dot={{ r:2 }}
                activeDot={{ r: 4 }}
                isAnimationActive
                animationDuration={650}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
