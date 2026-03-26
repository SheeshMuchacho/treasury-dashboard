import { Button } from "~/components/ui/button"
import { DateField } from "~/components/ui/date-range-picker"
import { AppHeader } from "~/components/app-header"
import { toast } from "sonner"

type Props = {
  from: string
  setFrom: (v: string) => void
  to: string
  setTo: (v: string) => void
  clearDates: () => void
}

export function ForecastControls({
  from,
  setFrom,
  to,
  setTo,
  clearDates,
}: Props) {
  const hasDates = Boolean(from || to)

  const handleClear = () => {
    clearDates()

    toast.success("Date range cleared", {
      description: "Showing full forecast range",
    })
  }

  return (
    <AppHeader
      title="Cashflow Forecast"
      rightSlot={
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-56">
            <DateField
              value={from}
              placeholder="Start date"
              onChange={(nextFrom) => {
                if (!nextFrom) {
                  setFrom("")
                  return
                }

                setFrom(nextFrom)

                // if end missing, set it to start
                if (!to) setTo(nextFrom)

                // keep range sane
                if (to && nextFrom > to) setTo(nextFrom)
              }}
            />
          </div>

          <div className="w-full sm:w-56">
            <DateField
              value={to}
              placeholder="End date"
              onChange={(nextTo) => {
                if (!nextTo) {
                  setTo("")
                  return
                }

                setTo(nextTo)

                // if start missing, set it to end
                if (!from) setFrom(nextTo)

                // keep range sane
                if (from && nextTo < from) setFrom(nextTo)
              }}
            />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-9"
            onClick={handleClear}
            disabled={!hasDates}
          >
            Clear
          </Button>
        </div>
      }
    />
  )
}
