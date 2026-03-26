import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { cn } from "~/lib/utils"
import { WIDGETS, type WidgetId } from "../../../components/widgets/registry"
import { WidgetRenderer } from "./overview-widget-renderer"

export function WidgetFrame({ id, isEditing }: { id: WidgetId; isEditing: boolean }) {
  const def = WIDGETS.find((w) => w.id === id)

  return (
    <Card className={cn("relative group flex h-full flex-col overflow-hidden border", isEditing ? "ring-2 ring-primary/20" : "")}>
      <CardHeader
        className={cn(
          "widget-header relative flex min-h-14 flex-row items-center justify-between px-5",
          "border-b bg-muted/30 backdrop-blur",
          "group-hover:bg-muted/40 transition-colors",
          isEditing ? "cursor-grab active:cursor-grabbing" : ""
        )}
      >

        <div className="relative flex items-center gap-3 overflow-hidden">
          <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-primary/80" />

          <CardTitle className="pl-3 truncate text-sm font-semibold tracking-tight">
            {def?.title ?? id}
          </CardTitle>
        </div>

        {isEditing && (
          <div className="flex items-center gap-2 rounded-md bg-muted/40 px-2 py-1 text-muted-foreground">
            <GripIcon className="h-4 w-4" />
          </div>
        )}

      </CardHeader>

      <CardContent className="relative flex-1 min-h-0 w-full px-5 overflow-auto">
        <WidgetRenderer id={id} />
      </CardContent>

      {isEditing && (
        <div className="pointer-events-none absolute bottom-2 right-2 opacity-0 group-hover:opacity-100">
          <div className="flex h-6 w-6 items-end justify-end rounded-tl-lg border-l-2 border-t-2 border-primary/30 bg-primary/20 p-0.5">
            <ResizeCornerIcon className="h-3.5 w-3.5 text-primary/60" />
          </div>
        </div>
      )}
    </Card>
  )
}

function GripIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="9" cy="12" r="1" />
      <circle cx="9" cy="5" r="1" />
      <circle cx="9" cy="19" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="15" cy="5" r="1" />
      <circle cx="15" cy="19" r="1" />
    </svg>
  )
}

function ResizeCornerIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </svg>
  )
}
