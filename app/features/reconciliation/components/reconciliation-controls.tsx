import * as React from "react"
import { Card } from "~/components/ui/card"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import type { DateRange } from "../../../lib/dates"
import { DateField } from "../../../components/ui/date-range-picker"
import { AppHeader } from "~/components/app-header"

type Props = {
  tolerance: number
  setTolerance: (v: number) => void

  dateRange: DateRange | null
  setDateRange: React.Dispatch<React.SetStateAction<DateRange | null>>
  clearDateRange: () => void

  matchesCount: number
}

export function ReconciliationFilters({
  tolerance,
  setTolerance,
  dateRange,
  setDateRange,
  clearDateRange,
}: Props) {
  const from = dateRange?.from ?? ""
  const to = dateRange?.to ?? ""
  const hasDates = Boolean(from || to)

  return (
    <div className="space-y-6">
      <AppHeader
        title="Reconciliation"
        rightSlot={
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Tolerance</span>
              <Input
                value={String(tolerance)}
                onChange={(e) => setTolerance(Number(e.target.value) || 0)}
                inputMode="numeric"
                placeholder="50"
                className="h-9 w-24 text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="w-full sm:w-56">
                <DateField
                  value={from}
                  onChange={(nextFrom) => {
                    setDateRange((prev) => {
                      const prevTo = prev?.to
                      const safeTo = !prevTo || nextFrom > prevTo ? nextFrom : prevTo
                      return { from: nextFrom, to: safeTo }
                    })
                  }}
                  placeholder="Start date"
                />
              </div>

              <div className="w-full sm:w-56">
                <DateField
                  value={to}
                  onChange={(nextTo) => {
                    setDateRange((prev) => {
                      const prevFrom = prev?.from
                      const safeFrom = !prevFrom || nextTo < prevFrom ? nextTo : prevFrom
                      return { from: safeFrom, to: nextTo }
                    })
                  }}
                  placeholder="End date"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-9"
                onClick={clearDateRange}
                disabled={!hasDates}
              >
                Clear
              </Button>
            </div>
          </div>
        }
      />
    </div>
  )
}
