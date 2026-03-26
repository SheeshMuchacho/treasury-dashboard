import * as React from "react"
import { format, parseISO, isValid } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { Button } from "~/components/ui/button"
import { Calendar } from "~/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { cn } from "~/lib/utils"

function parseDate(value: string) {
  if (!value) return null
  const d = parseISO(value) 
  return isValid(d) ? d : null
}

export function DateField({
  value,
  onChange,
  placeholder = "Pick a date",
  className,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}) {
  const selected = React.useMemo(() => parseDate(value), [value])

  const [open, setOpen] = React.useState(false)
  const [month, setMonth] = React.useState<Date>(() => selected ?? new Date())

  React.useEffect(() => {
    if (open) setMonth(selected ?? new Date())
  }, [open, selected])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn("h-9 w-full justify-start gap-2", className)}
        >
          <CalendarIcon className="h-4 w-4 opacity-70" />
          <span className={cn(!value && "text-muted-foreground")}>
            {selected ? format(selected, "MMM dd, yyyy") : placeholder}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected ?? undefined}
          month={month}
          onMonthChange={setMonth}
          onSelect={(d) => {
            if (!d) return
            onChange(format(d, "yyyy-MM-dd"))
            setOpen(false)
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}
