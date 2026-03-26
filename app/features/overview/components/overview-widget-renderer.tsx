import type { WidgetId } from "../../../components/widgets/registry"

import { RecentTransactionsWidget } from "../../../components/widgets/recent-transactions-widget"
import { CashBalanceChartWidget } from "../../../components/widgets/cash-balance-widget"
import { Kpi30DayInflowWidget, Kpi7DayBurnWidget, KpiTotalCashWidget } from "../../../components/widgets/kpi-widget"

export function WidgetRenderer({ id }: { id: WidgetId }) {
  if (id === "kpi_total_cash") return <KpiTotalCashWidget />
  if (id === "kpi_7d_burn") return <Kpi7DayBurnWidget />
  if (id === "kpi_30d_inflow") return <Kpi30DayInflowWidget />
  if (id === "chart_cash_balance") return <CashBalanceChartWidget />
  if (id === "table_recent_transactions") return <RecentTransactionsWidget />

  return <Placeholder title={id} />
}

function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-dashed border-muted-foreground/20 bg-muted/10 p-6 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
        <ChartIcon className="h-5 w-5 text-primary/60" />
      </div>
      <span className="text-xs font-medium text-muted-foreground">{title}</span>
    </div>
  )
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  )
}
