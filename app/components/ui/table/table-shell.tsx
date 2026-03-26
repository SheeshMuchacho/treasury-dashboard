import * as React from "react"
import { Card } from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import { Input } from "~/components/ui/input"
import { cn } from "~/lib/utils"

type Props = {
  title: string
  countLabel: string
  loading: boolean

  search?: string
  setSearch?: (v: string) => void
  searchPlaceholder?: string

  filterSlot?: React.ReactNode

  thead: React.ReactNode
  tbody: React.ReactNode
  footer?: React.ReactNode

  paginationSlot?: React.ReactNode

  className?: string
  tableWrapClassName?: string
}

export function TableShell({
  title,
  countLabel,
  loading,
  search,
  setSearch,
  searchPlaceholder = "Search",
  filterSlot,
  thead,
  tbody,
  footer,
  paginationSlot,
  className,
  tableWrapClassName,
}: Props) {
  const showSearch = typeof search === "string" && typeof setSearch === "function"

  return (
    <Card className={cn("p-4", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold">{title}</div>
          <Badge variant="secondary">{loading ? "Loading" : countLabel}</Badge>
        </div>

        {(showSearch || filterSlot) ? (
          <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
            {showSearch ? (
              <div className="relative w-full sm:w-56">
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-9 w-full"
                />
              </div>
            ) : null}

            {filterSlot ? <div className="shrink-0">{filterSlot}</div> : null}
          </div>
        ) : null}
      </div>

      <div className={cn("overflow-auto rounded-lg border", tableWrapClassName ?? "max-h-110")}>
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-background shadow-sm">{thead}</thead>
          <tbody>{tbody}</tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">{footer ?? null}</div>
        <div className="ml-auto">{paginationSlot ?? null}</div>
      </div>
    </Card>
  )
}
