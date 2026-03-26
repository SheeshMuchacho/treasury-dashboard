import * as React from "react"
import { Responsive, WidthProvider } from "react-grid-layout/legacy"
import { cn } from "~/lib/utils"
import { loadJson, saveJson } from "~/lib/storage"
import { WIDGETS } from "../../components/widgets/registry"
import { WidgetFrame } from "./components/overview-widget-frame"
import { OverviewControls } from "./components/overview-controls"

import {
  BREAKPOINTS,
  COLS,
  LS_KEY,
  defaultLayouts,
  normalizeLayouts,
  type GridLayouts,
} from "./layout/layouts"

import "react-grid-layout/css/styles.css"
import "react-resizable/css/styles.css"

const ResponsiveGridLayout = WidthProvider(Responsive)

export function OverviewPage() {
  const [isEditing, setIsEditing] = React.useState(false)
  const [resetOpen, setResetOpen] = React.useState(false)

  const [layouts, setLayouts] = React.useState<GridLayouts>(() => {
    if (typeof window === "undefined") return defaultLayouts()
    const saved = loadJson<GridLayouts>(LS_KEY, defaultLayouts())
    return normalizeLayouts(saved)
  })

  const onLayoutChange = (_: any, allLayouts: GridLayouts) => {
    const normalized = normalizeLayouts(allLayouts)
    setLayouts(normalized)
    saveJson(LS_KEY, normalized)
  }

  const resetLayoutsToDefault = () => {
    const next = defaultLayouts()
    setLayouts(next)
    saveJson(LS_KEY, next)
    setResetOpen(false)
  }

  return (
    <div className="space-y-6">
      <OverviewControls
        isEditing={isEditing}
        setIsEditing={setIsEditing}
        resetOpen={resetOpen}
        setResetOpen={setResetOpen}
        onReset={resetLayoutsToDefault}
      />

      <div className={cn("min-h-125 rounded-xl", isEditing && "bg-muted/5 p-4")}>
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={BREAKPOINTS}
          cols={COLS}
          rowHeight={60}
          isDraggable={isEditing}
          isResizable={isEditing}
          draggableHandle=".widget-header"
          margin={[16, 16]}
          containerPadding={[0, 0]}
          onLayoutChange={onLayoutChange}
          compactType="vertical"
          preventCollision={false}
          resizeHandle={<div className="react-resizable-handle react-resizable-handle-se" />}
        >
          {WIDGETS.map((w) => (
            <div key={w.id} className="h-full">
              <WidgetFrame id={w.id} isEditing={isEditing} />
            </div>
          ))}
        </ResponsiveGridLayout>
      </div>
    </div>
  )
}
