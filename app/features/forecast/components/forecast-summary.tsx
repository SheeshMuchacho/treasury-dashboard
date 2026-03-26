import { Card } from "~/components/ui/card"
import { cn } from "~/lib/utils"
import type { CashflowPoint } from "../lib/forecast-utils"
import { CountingNumber } from "~/components/ui/counting-number"

function Money({
  value,
  speed = "normal",
  className,
}: {
  value: number
  speed?: "slow" | "normal" | "fast"
  className?: string
}) {
  const transition =
    speed === "fast"
      ? { stiffness: 260, damping: 26 }
      : speed === "slow"
        ? { stiffness: 120, damping: 28 }
        : { stiffness: 180, damping: 30 }

  return (
    <CountingNumber
      number={value}
      fromNumber={0}
      transition={transition}
      className={cn("tabular-nums", className)}
    />
  )
}

export function ForecastSummary({
  summary,
}: {
  summary: {
    start: CashflowPoint | null
    end: CashflowPoint | null
    min: CashflowPoint | null
    max: CashflowPoint | null
    netChange: number | null
  }
}) {
  return (
    <Card className="p-5 lg:col-span-1">
      <div className="space-y-5">
        {/* Main story */}
        <div className="space-y-3">
          <div>
            <div className="text-xs text-muted-foreground">Start balance</div>
            <div className="text-2xl font-bold">
              {summary.start ? <Money value={summary.start.value} speed="slow" /> : "—"}
            </div>
            <div className="text-xs text-muted-foreground">
              {summary.start?.date}
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground">End balance</div>
            <div className="text-3xl font-bold">
              {summary.end ? <Money value={summary.end.value} speed="normal" /> : "—"}
            </div>
            <div className="text-xs text-muted-foreground">
              {summary.end?.date}
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground">Net change</div>
            <div
              className={cn(
                "text-2xl font-bold",
                typeof summary.netChange === "number" &&
                  (summary.netChange < 0 ? "text-red-500" : "text-emerald-500"),
              )}
            >
              {typeof summary.netChange === "number" ? (
                <Money value={summary.netChange} speed="fast" />
              ) : (
                "—"
              )}
            </div>
          </div>
        </div>

        {/* Risk context */}
        <div className="grid grid-cols-2 gap-4 pt-3 border-t">
          <div>
            <div className="text-xs text-muted-foreground">Lowest cash point</div>
            <div className="font-semibold">
              {summary.min ? <Money value={summary.min.value} /> : "—"}
            </div>
            <div className="text-xs text-muted-foreground">
              {summary.min?.date}
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground">Highest cash point</div>
            <div className="font-semibold">
              {summary.max ? <Money value={summary.max.value} /> : "—"}
            </div>
            <div className="text-xs text-muted-foreground">
              {summary.max?.date}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
