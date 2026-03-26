import { Skeleton } from "~/components/ui/skeleton/skeleton"
import { cn } from "~/lib/utils"

type WidgetSkeletonProps = {
  variant?: "chart" | "kpi" | "table" | "generic"
  className?: string
}

export function WidgetSkeleton({ variant = "generic", className }: WidgetSkeletonProps) {
if (variant === "kpi") {
  return (
    <div className={cn("flex h-full w-full flex-col justify-between gap-4 py-2", className)}>
      <div className="space-y-3">
        <Skeleton className="h-7 w-24" />

        <Skeleton className="h-9 w-40 rounded-lg" />

        <Skeleton className="h-7 w-56" />
      </div>

      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-18 rounded-full" />
      </div>
    </div>
  )
}

  if (variant === "table") {
    return (
      <div className={cn("flex h-full w-full flex-col gap-3 py-2", className)}>
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/5" />
        </div>
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
    )
  }

  if (variant === "chart") {
    return (
      <div className={cn("flex h-full w-full flex-col gap-3", className)}>
        {/* control bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-7 w-24" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-7 w-12" />
            <Skeleton className="h-7 w-12" />
            <Skeleton className="h-7 w-12" />
          </div>
        </div>

        {/* plot area */}
        <div className="relative flex-1 rounded-lg border bg-muted/10 p-4">
          <Skeleton className="absolute left-4 top-4 bottom-4 w-px" />
          <Skeleton className="absolute left-4 right-4 bottom-4 h-px" />
          <Skeleton className="h-full w-full rounded-md" />
        </div>

        {/* helper text */}
        <Skeleton className="h-4 w-2/3" />
      </div>
    )
  }

  return (
    <div className={cn("flex h-full w-full flex-col gap-4 py-4", className)}>
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  )
}
