import * as React from "react"
import { useBankTransactions } from "~/lib/queries"
import { useCrossFilter } from "~/state/cross-filter"
import type { BankTransaction } from "~/types/treasury"
import { KpiCard } from "../../features/overview/components/kpi-card"
import { WidgetSkeleton } from "../ui/skeleton/widget-skeleton"
import {
  calc7DayBurn,
  calc30DayInflow,
  calcTotalCashSimple,
} from "../../features/overview/kpi/calculations"

function formatMoney(value: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    return `${value.toLocaleString()} ${currency}`
  }
}

export function KpiTotalCashWidget() {
  const { data, isLoading, error } = useBankTransactions()
  const { currency } = useCrossFilter()

  const value = React.useMemo(() => {
    const txs = (data ?? []) as BankTransaction[]
    return calcTotalCashSimple(txs.filter((t) => t.currency === currency))
  }, [data, currency])

  if (isLoading) return <WidgetSkeleton variant="kpi" />

  if (error) {
    return (
      <KpiCard
        title="Total Cash"
        value="Error"
        subtitle="Failed to load"
      />
    )
  }

  return (
    <KpiCard
      title="Total Cash"
      value={formatMoney(value, currency)}
      subtitle={`Net cash movement in ${currency}`}
      trend={{ label: "Mock derived", kind: "neutral" }}
    />
  )
}

export function Kpi7DayBurnWidget() {
  const { data, isLoading, error } = useBankTransactions()
  const { currency } = useCrossFilter()

  const burn = React.useMemo(() => {
    const txs = (data ?? []) as BankTransaction[]
    return calc7DayBurn(txs.filter((t) => t.currency === currency))
  }, [data, currency])

  if (isLoading) return <WidgetSkeleton variant="kpi" />

  if (error) {
    return (
      <KpiCard
        title="7 Day Burn"
        value="Error"
        subtitle="Failed to load"
      />
    )
  }

  return (
    <KpiCard
      title="7 Day Burn"
      value={formatMoney(burn, currency)}
      subtitle={`Outflow over last 7 days in ${currency}`}
      trend={{
        label: burn > 0 ? "Burning" : "Stable",
        kind: burn > 0 ? "bad" : "good",
      }}
    />
  )
}

export function Kpi30DayInflowWidget() {
  const { data, isLoading, error } = useBankTransactions()
  const { currency } = useCrossFilter()

  const inflow = React.useMemo(() => {
    const txs = (data ?? []) as BankTransaction[]
    return calc30DayInflow(txs.filter((t) => t.currency === currency))
  }, [data, currency])

  if (isLoading) return <WidgetSkeleton variant="kpi" />

  if (error) {
    return (
      <KpiCard
        title="30 Day Inflow"
        value="Error"
        subtitle="Failed to load"
      />
    )
  }

  return (
    <KpiCard
      title="30 Day Inflow"
      value={formatMoney(inflow, currency)}
      subtitle={`Inflows over last 30 days in ${currency}`}
      trend={{ label: "Inflow", kind: "good" }}
    />
  )
}
