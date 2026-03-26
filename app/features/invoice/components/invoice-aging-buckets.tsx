"use client"

import * as React from "react"
import { Card } from "~/components/ui/card"
import { cn } from "~/lib/utils"
import { CountingNumber } from "~/components/ui/counting-number"

type InvoiceLike = {
  amount: number
  currency: string
  status: "open" | "paid"
  dueDate: string
}

export type AgingBucketKey =
  | "all"
  | "not_due"
  | "due_0_30"
  | "due_31_60"
  | "due_61_90"
  | "due_90_plus"
  | "paid"

type BucketDef = {
  key: AgingBucketKey
  label: string
  hint: string
  tone: "neutral" | "good" | "warn" | "bad"
}

const BUCKETS: BucketDef[] = [
  { key: "all", label: "All", hint: "Everything", tone: "neutral" },
  { key: "not_due", label: "Not due", hint: "Due in future", tone: "good" },
  { key: "due_0_30", label: "0 to 30", hint: "Days overdue", tone: "warn" },
  { key: "due_31_60", label: "31 to 60", hint: "Days overdue", tone: "warn" },
  { key: "due_61_90", label: "61 to 90", hint: "Days overdue", tone: "bad" },
  { key: "due_90_plus", label: "90 plus", hint: "Days overdue", tone: "bad" },
  { key: "paid", label: "Paid", hint: "Closed items", tone: "neutral" },
]

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(aIso: string, bIso: string) {
  const a = new Date(aIso).getTime()
  const b = new Date(bIso).getTime()
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  return Math.ceil((b - a) / (24 * 60 * 60 * 1000))
}

// overdueDays is positive when overdue, zero or negative when not overdue
function overdueDays(dueIso: string, today: string) {
  const d = daysBetween(dueIso, today)
  if (typeof d !== "number") return null
  return Math.max(0, d)
}

function bucketForInvoice(inv: InvoiceLike, today: string): AgingBucketKey {
  if (inv.status === "paid") return "paid"

  const od = overdueDays(inv.dueDate, today)
  if (od === null) return "all"
  if (od === 0) return "not_due"

  if (od >= 1 && od <= 30) return "due_0_30"
  if (od >= 31 && od <= 60) return "due_31_60"
  if (od >= 61 && od <= 90) return "due_61_90"
  return "due_90_plus"
}

function toneClasses(tone: BucketDef["tone"]) {
  if (tone === "good") return "border-emerald-500/25 bg-emerald-500/5"
  if (tone === "warn") return "border-amber-500/25 bg-amber-500/5"
  if (tone === "bad") return "border-red-500/25 bg-red-500/5"
  return "border-border bg-muted/10"
}

function toneAccent(tone: BucketDef["tone"]) {
  if (tone === "good") return "text-emerald-500"
  if (tone === "warn") return "text-amber-500"
  if (tone === "bad") return "text-red-500"
  return "text-foreground"
}

function Money({
  value,
  className,
  speed = "normal",
}: {
  value: number
  className?: string
  speed?: "slow" | "normal" | "fast"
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

function Count({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  return (
    <CountingNumber
      number={value}
      fromNumber={0}
      transition={{ stiffness: 240, damping: 26 }}
      className={cn("tabular-nums", className)}
    />
  )
}

type Props = {
  invoices: InvoiceLike[]
  selected?: AgingBucketKey
  onSelect?: (key: AgingBucketKey) => void
  className?: string
}

export function InvoiceAgingBuckets({
  invoices,
  selected = "all",
  onSelect,
  className,
}: Props) {
  const today = React.useMemo(() => todayIso(), [])

  const stats = React.useMemo(() => {
    const base: Record<AgingBucketKey, { count: number; total: number }> = {
      all: { count: 0, total: 0 },
      not_due: { count: 0, total: 0 },
      due_0_30: { count: 0, total: 0 },
      due_31_60: { count: 0, total: 0 },
      due_61_90: { count: 0, total: 0 },
      due_90_plus: { count: 0, total: 0 },
      paid: { count: 0, total: 0 },
    }

    for (const inv of invoices) {
      base.all.count += 1
      base.all.total += inv.amount

      const b = bucketForInvoice(inv, today)
      base[b].count += 1
      base[b].total += inv.amount
    }

    return base
  }, [invoices, today])

  return (
    <Card className={cn("p-4", className)}>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BUCKETS.map((b) => {
          const s = stats[b.key]
          const active = selected === b.key

          return (
            <button
              key={b.key}
              type="button"
              onClick={() => onSelect?.(b.key)}
              className={cn(
                "group rounded-xl border p-3 text-left transition",
                "hover:bg-muted/20",
                toneClasses(b.tone),
                active && "ring-2 ring-ring ring-offset-2 ring-offset-background",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">{b.label}</div>
                  <div className="text-xs text-muted-foreground">{b.hint}</div>
                </div>

                <div className={cn("text-xs font-medium", toneAccent(b.tone))}>
                  <Count value={s.count} />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-xs text-muted-foreground">Total amount</div>
                <div className={cn("mt-0.5 text-lg font-bold", toneAccent(b.tone))}>
                  <Money value={Math.round(s.total)} speed={b.key === "all" ? "slow" : "normal"} />
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </Card>
  )
}

export function filterInvoicesByBucket<T extends InvoiceLike>(
  invoices: T[],
  bucket: AgingBucketKey,
): T[] {
  if (bucket === "all") return invoices
  return invoices.filter((inv) => bucketForInvoice(inv, todayIso()) === bucket)
}
