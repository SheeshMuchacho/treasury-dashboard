import * as React from "react"
import { useNavigation } from "react-router"
import { Reuleaux } from "ldrs/react"
import "ldrs/react/Reuleaux.css"
import { cn } from "~/lib/utils"

const MIN_VISIBLE_MS = 600
const ENTER_MS = 250
const EXIT_MS = 250

type Props = {
  className?: string
  forceShow?: boolean
  label?: string
}

export function GlobalRouteLoader({ className, forceShow = false }: Props) {
  const nav = useNavigation()
  const shouldShow = forceShow || nav.state !== "idle"

  const [mounted, setMounted] = React.useState(false)
  const [visible, setVisible] = React.useState(false)

  const shownAtRef = React.useRef<number>(0)
  const minTimerRef = React.useRef<number | null>(null)
  const exitTimerRef = React.useRef<number | null>(null)

  const clearTimers = React.useCallback(() => {
    if (minTimerRef.current) window.clearTimeout(minTimerRef.current)
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
    minTimerRef.current = null
    exitTimerRef.current = null
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  React.useEffect(() => {
    if (shouldShow) {
      clearTimers()

      if (!mounted) setMounted(true)
      if (!visible) setVisible(true)

      // IMPORTANT: reset every time we show
      shownAtRef.current = Date.now()
      return
    }

    if (!mounted) return

    const elapsed = Date.now() - shownAtRef.current
    const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed)

    clearTimers()
    minTimerRef.current = window.setTimeout(() => {
      setVisible(false)

      exitTimerRef.current = window.setTimeout(() => {
        setMounted(false)
        shownAtRef.current = 0
      }, EXIT_MS)
    }, remaining)
  }, [shouldShow, mounted, visible, clearTimers])

  if (!mounted) return null

  const overlayStyle: React.CSSProperties = {
    animationDuration: `${visible ? ENTER_MS : EXIT_MS}ms`,
  }

  return (
    <div
      style={overlayStyle}
      className={cn(
        "fixed inset-0 z-40 flex items-center justify-center",
        "bg-transparent pointer-events-auto",
        visible
          ? "bg-background animate-in fade-in ease-out"
          : "bg-background animate-out fade-out ease-in",
        className,
      )}
    >
      <div
        style={overlayStyle}
        className={cn(
          "rounded-2xl border bg-card/70 px-6 py-5 shadow-xl backdrop-blur-xl",
          visible
            ? "animate-in zoom-in-95 ease-out"
            : "animate-out zoom-out-95 ease-in",
        )}
      >
        <Reuleaux size={42} stroke={5} strokeLength={0.15} bgOpacity={0.1} speed={1} color="white" />
      </div>
    </div>
  )
}
