import { cn } from "~/lib/utils"

function SkeletonCell({ className }: { className?: string }) {
  return <div className={cn("h-4 w-full rounded bg-muted/60 animate-pulse", className)} />
}

export function TableSkeleton({
  rowsCount = 8,
  columns = 4,
  cellWidths,
  rightAlignCols,
}: {
  rowsCount?: number
  columns?: number
  cellWidths?: Array<string | undefined>
  rightAlignCols?: number[]
}) {
  const right = new Set(rightAlignCols ?? [])

  return (
    <>
      {Array.from({ length: rowsCount }).map((_, rowIdx) => (
        <tr key={`sk-${rowIdx}`} className="border-b">
          {Array.from({ length: columns }).map((__, colIdx) => (
            <td
              key={`sk-${rowIdx}-${colIdx}`}
              className={cn("px-3 py-2", right.has(colIdx) ? "text-right" : "text-left")}
            >
              <SkeletonCell className={cellWidths?.[colIdx] ?? "w-24"} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}
