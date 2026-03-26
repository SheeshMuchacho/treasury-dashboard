import { ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "~/lib/utils"

type Props = {
  label: string
  active: boolean
  dir?: "asc" | "desc"
  onClick: () => void
  align?: "left" | "right"
}

export function SortTh({ label, active, dir, onClick, align = "left" }: Props) {
  return (
    <th className={cn("px-3 py-2 font-medium", align === "right" ? "text-right" : "text-left")}>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex items-center gap-1 rounded px-1",
          "hover:bg-muted/40 cursor-pointer",
          active ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <span>{label}</span>

        {active ? (
          dir === "asc" ? (
            <ChevronUp className="h-3.5 w-3.5 opacity-70" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          )
        ) : (
          <ChevronUp className="h-3.5 w-3.5 opacity-0 group-hover:opacity-40" />
        )}
      </button>
    </th>
  )
}
