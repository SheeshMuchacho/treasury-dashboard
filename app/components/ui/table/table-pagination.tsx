import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { ChevronDown, Check } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"

type Props = {
  page: number
  pageSize: number
  total: number
  onPageChange: (next: number) => void
  onPageSizeChange?: (size: number) => void
  pageSizeOptions?: number[]
  className?: string
}

export function TablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  className,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)

  const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1
  const to = Math.min(total, safePage * pageSize)

  const canFirst = safePage !== 1
  const canPrev = safePage !== 1
  const canNext = safePage !== totalPages
  const canLast = safePage !== totalPages

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-end gap-2 text-xs text-muted-foreground",
        className,
      )}
    >
      <div className="mr-auto hidden sm:block">
        {from} to {to} of {total}
      </div>

      {onPageSizeChange ? (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-2 px-3 text-sm"
            >
              <span className="text-muted-foreground">Rows</span>
              <span className="font-medium text-foreground">{pageSize}</span>
              <ChevronDown className="h-4 w-4 opacity-70" />
            </Button>
          </PopoverTrigger>

          <PopoverContent
            align="end"
            side="top"
            sideOffset={8}
            className="w-40 p-1"
          >
            <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
              Rows per page
            </div>

            <div className="flex flex-col">
              {pageSizeOptions.map((s) => {
                const active = s === pageSize
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onPageSizeChange(s)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-2 py-2 text-sm text-foreground outline-none",
                      "hover:bg-accent hover:text-accent-foreground",
                      active && "bg-accent text-accent-foreground",
                    )}
                  >
                    <span>{s}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-xs opacity-70">per page</span>
                      {active ? <Check className="h-4 w-4" /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          </PopoverContent>
        </Popover>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className="h-9 px-3"
        onClick={() => onPageChange(1)}
        disabled={!canFirst}
      >
        First
      </Button>

      <Button
        type="button"
        variant="outline"
        className="h-9 px-3"
        onClick={() => onPageChange(safePage - 1)}
        disabled={!canPrev}
      >
        Prev
      </Button>

      <div className="min-w-20 text-center text-sm text-foreground">
        {safePage} of {totalPages}
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-9 px-3"
        onClick={() => onPageChange(safePage + 1)}
        disabled={!canNext}
      >
        Next
      </Button>

      <Button
        type="button"
        variant="outline"
        className="h-9 px-3"
        onClick={() => onPageChange(totalPages)}
        disabled={!canLast}
      >
        Last
      </Button>
    </div>
  )
}
