import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { CountingNumber } from "~/components/ui/counting-number"
import { cn } from "~/lib/utils"

function extractNumber(value: string) {
  // pulls first numeric chunk from strings like "LKR 1,234,567" or "$12,345"
  const match = value.match(/-?\d[\d,]*(\.\d+)?/)
  if (!match) return null
  const raw = match[0].replace(/,/g, "")
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}

export function KpiCard({
  title,
  value,
  subtitle,
  trend,
  className,
}: {
  title: string
  value: string
  subtitle?: string
  trend?: { label: string; kind: "good" | "bad" | "neutral" }
  className?: string
}) {
  const n = React.useMemo(() => extractNumber(value), [value])


  const parts = React.useMemo(() => {
    if (n === null) return { prefix: "", suffix: "" }

    const match = value.match(/-?\d[\d,]*(\.\d+)?/)
    if (!match?.index && match?.index !== 0) return { prefix: "", suffix: "" }

    const start = match.index
    const end = start + match[0].length

    return {
      prefix: value.slice(0, start),
      suffix: value.slice(end),
    }
  }, [value, n])

  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-1">
        <div className="text-2xl font-bold tracking-tight tabular-nums">
          {n !== null ? (
            <>
              <span>{parts.prefix}</span>
              <CountingNumber
                number={n}
                fromNumber={0}
                decimalPlaces={0}
                inView
                inViewOnce
              />
              <span>{parts.suffix}</span>
            </>
          ) : (
            value
          )}
        </div>

        {subtitle ? <div className="text-xs text-muted-foreground">{subtitle}</div> : null}

        {trend ? (
          <div
            className={cn(
              "mt-2 inline-flex w-fit items-center rounded-full border px-2 py-1 text-xs",
              trend.kind === "good" && "text-emerald-600 border-emerald-600/30 bg-emerald-600/10",
              trend.kind === "bad" && "text-red-600 border-red-600/30 bg-red-600/10",
              trend.kind === "neutral" && "text-muted-foreground border-border bg-muted/30",
            )}
          >
            {trend.label}
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
