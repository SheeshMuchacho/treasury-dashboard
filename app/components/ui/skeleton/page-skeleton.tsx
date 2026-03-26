import { Skeleton } from "./skeleton"
import { Card } from "~/components/ui/card"
import { cn } from "~/lib/utils"
import { WidgetSkeleton } from "./widget-skeleton"

type PageSkeletonProps = {
  className?: string
}

export function PageSkeleton({ className }: PageSkeletonProps) {
  return (
    <div className={cn("space-y-4", className)}>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 rounded-lg border bg-muted/20 p-1">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-7 w-24" />
            </div>

            <div className="hidden h-7 w-px bg-border md:block" />

            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Skeleton className="h-7 w-12" />
            <Skeleton className="h-7 w-12" />
            <Skeleton className="h-7 w-12" />
          </div>
        </div>
      </Card>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <Card className="p-4 lg:col-span-1">
          <WidgetSkeleton variant="kpi" />
        </Card>

        <Card className="p-4 lg:col-span-3">
          <div className="h-80">
            <WidgetSkeleton variant="chart" className="h-full" />
          </div>
        </Card>
      </div>

      {/* Table */}
      <Card className="p-4">
        <WidgetSkeleton variant="table" />
      </Card>
    </div>
  )
}
