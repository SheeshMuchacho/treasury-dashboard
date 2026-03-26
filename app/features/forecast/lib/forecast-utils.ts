export type CashflowPoint = { date: string; value: number }

export type CashflowScenarios = {
  baseline?: CashflowPoint[]
  conservative?: CashflowPoint[]
  aggressive?: CashflowPoint[]
}

export type ScenarioKey = keyof CashflowScenarios

export function normalizeSeries(raw: unknown): CashflowScenarios {
  if (!raw || typeof raw !== "object") return {}
  const obj = raw as Record<string, unknown>

  const toPoints = (v: unknown): CashflowPoint[] => {
    if (!Array.isArray(v)) return []
    return v
      .filter(Boolean)
      .map((x: any) => ({
        date: String(x.date),
        value: Number(x.value),
      }))
      .filter((p) => p.date && Number.isFinite(p.value))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  return {
    baseline: toPoints(obj.baseline),
    conservative: toPoints(obj.conservative),
    aggressive: toPoints(obj.aggressive),
  }
}

export function isValidDateStr(s: string) {
  return Boolean(s) && Number.isFinite(new Date(s).getTime())
}

export function inRange(d: string, from: string, to: string) {
  const t = new Date(d).getTime()
  return t >= new Date(from).getTime() && t <= new Date(to).getTime()
}

export function filterByQuickDays(data: CashflowPoint[], days: number): CashflowPoint[] {
  if (!data.length) return []
  const last = data[data.length - 1]
  const end = new Date(last.date).getTime()
  if (!Number.isFinite(end)) return []
  const start = end - days * 24 * 60 * 60 * 1000

  return data.filter((p) => {
    const t = new Date(p.date).getTime()
    return Number.isFinite(t) && t >= start && t <= end
  })
}

export function formatMoney(v: number) {
  return v.toLocaleString()
}

export function computeSummary(points: CashflowPoint[]) {
  if (!points.length) {
    return {
      start: null as CashflowPoint | null,
      end: null as CashflowPoint | null,
      min: null as CashflowPoint | null,
      max: null as CashflowPoint | null,
      netChange: null as number | null,
    }
  }

  const start = points[0]
  const end = points[points.length - 1]

  let min = start
  let max = start
  for (const p of points) {
    if (p.value < min.value) min = p
    if (p.value > max.value) max = p
  }

  return {
    start,
    end,
    min,
    max,
    netChange: end.value - start.value,
  }
}

export function filterSeries(opts: {
  series: CashflowPoint[]
  from: string
  to: string
  quickDays: number
}) {
  const { series, from, to, quickDays } = opts
  if (!series.length) return []

  const hasFrom = isValidDateStr(from)
  const hasTo = isValidDateStr(to)

  if (hasFrom || hasTo) {
    const safeFrom = hasFrom ? from : hasTo ? to : ""
    const safeTo = hasTo ? to : hasFrom ? from : ""

    if (!safeFrom || !safeTo) return series

    const a = safeFrom <= safeTo ? { f: safeFrom, t: safeTo } : { f: safeTo, t: safeFrom }
    return series.filter((p) => inRange(p.date, a.f, a.t))
  }

  return filterByQuickDays(series, quickDays)
}
