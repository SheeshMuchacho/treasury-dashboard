import * as React from "react"
import { useCashflowTimeseries } from "~/lib/queries"
import { PageSkeleton } from "~/components/ui/skeleton/page-skeleton"

import {
  normalizeSeries,
  computeSummary,
  filterSeries,
  type ScenarioKey,
} from "./lib/forecast-utils"

import { ForecastControls } from "./components/forecast-controls"
import { ForecastSummary } from "./components/forecast-summary"
import { ForecastChart } from "./components/forecast-chart"
import { ForecastPointsTable } from "./components/forecast-table"

export function ForecastPage() {
  const { data, isLoading, error } = useCashflowTimeseries()

  const [scenario, setScenario] = React.useState<ScenarioKey>("baseline")
  const [from, setFrom] = React.useState("")
  const [to, setTo] = React.useState("")
  const [quickDays, setQuickDays] = React.useState<number>(90)

  const scenarios = React.useMemo(() => normalizeSeries(data), [data])

  const series = React.useMemo(() => {
    const selected = scenarios[scenario] ?? []
    if (selected.length) return selected
    return scenarios.baseline ?? []
  }, [scenarios, scenario])

  const filtered = React.useMemo(() => {
    return filterSeries({ series, from, to, quickDays })
  }, [series, from, to, quickDays])

  const summary = React.useMemo(() => computeSummary(filtered), [filtered])

  const clearDates = () => {
    setFrom("")
    setTo("")
  }

  if (isLoading) return <PageSkeleton />
  if (error) return <div className="text-sm text-red-500">Failed to load forecast</div>

  return (
    <div className="space-y-4">

      <ForecastControls
        from={from}
        setFrom={setFrom}
        to={to}
        setTo={setTo}
        clearDates={clearDates}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
        <ForecastSummary summary={summary} />
        <ForecastChart
          series={series}
          filtered={filtered}
          scenario={scenario}
          setScenario={setScenario}
          quickDays={quickDays}
          setQuickDays={setQuickDays}
          clearDates={clearDates}
          hasDates={Boolean(from || to)}
        />
      </div>

      <ForecastPointsTable rows={filtered} />
    </div>
  )
}
