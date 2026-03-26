import * as React from "react"
import { Card } from "~/components/ui/card"
import { useLedgerEntries } from "~/lib/queries"
import type { LedgerEntry } from "~/types/treasury"

import { InvoiceControls } from "./components/invoice-controls"
import { InvoicesTable } from "./components/invoice-table"
import { InvoiceAgingBuckets, filterInvoicesByBucket, type AgingBucketKey } from "./components/invoice-aging-buckets"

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

function formatMoney(v: number) {
  return v.toLocaleString()
}

function addDays(isoDate: string, days: number) {
  const t = new Date(isoDate).getTime()
  if (!Number.isFinite(t)) return isoDate
  const d = new Date(t + days * 24 * 60 * 60 * 1000)
  return d.toISOString().slice(0, 10)
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function buildInvoicesFromLedger(rows: LedgerEntry[]): Invoice[] {
  return rows.slice(0, 250).map((l, idx) => {
    const type: Invoice["type"] =
      (l.account || "").toLowerCase().includes("receivable") ? "receivable" : "payable"

    const amount = Math.abs(Number(l.amount) || 0)
    const date = String(l.date).slice(0, 10)
    const dueDate = addDays(date, type === "receivable" ? 14 : 7)

    const counterparty = type === "receivable" ? "Customer" : "Vendor"
    const status: InvoiceStatus = (l as any).reconciled ? "paid" : "open"

    return {
      id: `inv_${l.id ?? idx}`,
      type,
      date,
      dueDate,
      counterparty,
      currency: l.currency || "USD",
      amount,
      status,
      reference: l.reference,
    }
  })
}

export function InvoicesPage() {
  const { data: ledRaw, isLoading } = useLedgerEntries()

  const invoices = React.useMemo(() => {
    const ledger = (ledRaw ?? []) as LedgerEntry[]
    return buildInvoicesFromLedger(ledger)
  }, [ledRaw])

  const totals = React.useMemo(() => {
    const t = todayIso()
    let open = 0
    let paid = 0
    let overdue = 0

    for (const i of invoices) {
      if (i.status === "paid") paid += i.amount
      else {
        open += i.amount
        if (i.dueDate < t) overdue += i.amount
      }
    }
    return { open, paid, overdue }
  }, [invoices])

  const [bucket, setBucket] = React.useState<AgingBucketKey>("all")

  const bucketedInvoices = React.useMemo(() => {
    return filterInvoicesByBucket(invoices, bucket)
  }, [invoices, bucket])

  return (
    <div className="space-y-4">
      <InvoiceControls
        summarySlot={
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-lg border bg-muted/20 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Open </span>
              <span className="font-medium">{formatMoney(totals.open)}</span>
            </div>
          </div>
        }
      />

      <InvoiceAgingBuckets
        invoices={invoices}
        selected={bucket}
        onSelect={setBucket}
      />

      <Card className="p-4">
        <InvoicesTable loading={isLoading} invoices={bucketedInvoices} />
      </Card>
    </div>
  )
}
