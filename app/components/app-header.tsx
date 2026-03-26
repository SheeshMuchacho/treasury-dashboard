import * as React from "react"
import { cn } from "~/lib/utils"

type Props = {
  title: string
  rightSlot?: React.ReactNode
  className?: string
}

export function AppHeader({ title, rightSlot, className }: Props) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-xl border bg-card px-6 py-4",
        className,
      )}
    >
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>

      {rightSlot ? (
        <div className="flex items-center gap-3">{rightSlot}</div>
      ) : null}
    </div>
  )
}
