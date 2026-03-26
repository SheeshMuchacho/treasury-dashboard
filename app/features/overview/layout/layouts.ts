import { WIDGETS } from "../../../components/widgets/registry"

export const LS_KEY = "bo_overview_layouts_v2"

export const BREAKPOINTS = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }
export const COLS = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }

export type GridLayoutItem = {
  i: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
  static?: boolean
}

export type GridLayout = GridLayoutItem[]

export type GridLayouts = {
  [key: string]: GridLayout | undefined
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function buildDefaultLayoutForCols(cols: number): GridLayout {
  let x = 0
  let y = 0
  let rowMaxH = 0

  return WIDGETS.map((w) => {
    const wClamped = clamp(w.defaultW, 1, cols)
    const h = w.defaultH

    if (x + wClamped > cols) {
      x = 0
      y += rowMaxH
      rowMaxH = 0
    }

    rowMaxH = Math.max(rowMaxH, h)

    const item: GridLayoutItem = {
      i: w.id,
      x,
      y,
      w: wClamped,
      h,
      minW: clamp(2, 1, cols),
      minH: 3,
    }

    x += wClamped
    return item
  })
}

export function defaultLayouts(): GridLayouts {
  return Object.keys(COLS).reduce<GridLayouts>((acc, key) => {
    const cols = (COLS as Record<string, number>)[key]
    acc[key] = buildDefaultLayoutForCols(cols)
    return acc
  }, {})
}

export function normalizeLayouts(input: GridLayouts): GridLayouts {
  const base = defaultLayouts()
  const out: GridLayouts = { ...base, ...input }

  for (const bp of Object.keys(COLS)) {
    const cols = (COLS as Record<string, number>)[bp]
    const layout = out[bp] ?? base[bp]!

    out[bp] = layout.map((it) => ({
      ...it,
      w: clamp(it.w, 1, cols),
      x: clamp(it.x, 0, Math.max(0, cols - 1)),
      minW: clamp(it.minW ?? 1, 1, cols),
    }))
  }

  return out
}
