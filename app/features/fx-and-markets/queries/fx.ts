import * as React from "react"

export type FxRow = {
  ccy: string
  rate: number
  source: "api" | "mock"
}

type FxSnapshot = {
  base: string
  date: string
  rates: Record<string, number>
}

type UseExchangeRatesArgs = {
  base: string
}

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit, ms: number = 6000) {
  const controller = new AbortController()
  const t = window.setTimeout(() => controller.abort(), ms)
  try {
    const res = await fetch(input, { ...init, signal: controller.signal })
    return res
  } finally {
    window.clearTimeout(t)
  }
}

async function loadFallbackFx(): Promise<FxSnapshot> {
  const res = await fetch("/mocks/exchange-rates.json", { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to load fallback FX file")
  return (await res.json()) as FxSnapshot
}

function normalizeCode(s: string) {
  return (s || "").trim().toUpperCase()
}

/**
Returns:
- snapshot: the final effective snapshot with base = user base
- rows: union of API rates plus mock filled rates, each labeled by source
*/
export function useExchangeRates({ base }: UseExchangeRatesArgs) {
  const [snapshot, setSnapshot] = React.useState<FxSnapshot | null>(null)
  const [rows, setRows] = React.useState<FxRow[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<unknown>(null)

  React.useEffect(() => {
    let alive = true

    async function run() {
      setIsLoading(true)
      setError(null)

      const cleanBase = normalizeCode(base) || "USD"

      try {
        // 1) Always load fallback snapshot too, because you want to fill missing currencies.
        const fallback = await loadFallbackFx()

        // 2) Attempt live API.
        let apiSnap: FxSnapshot | null = null
        try {
          const url = `https://api.frankfurter.dev/v1/latest?from=${encodeURIComponent(cleanBase)}`
          const res = await fetchWithTimeout(url, undefined, 6000)
          if (!res.ok) throw new Error(`FX api failed ${res.status}`)
          const json = (await res.json()) as any

          apiSnap = {
            base: normalizeCode(json.base) || cleanBase,
            date: String(json.date || ""),
            rates: (json.rates ?? {}) as Record<string, number>,
          }
        } catch (e) {
          // keep apiSnap null, we will still show mock
          apiSnap = null
        }

        // 3) Convert fallback snapshot to the requested base if needed.
        const fbBase = normalizeCode(fallback.base) || "EUR"
        const fbRates = fallback.rates ?? {}

        let fallbackRatesForBase: Record<string, number> = {}
        if (cleanBase === fbBase) {
          fallbackRatesForBase = { ...fbRates }
        } else {
          // fallback dataset is usually base EUR. To convert to cleanBase:
          // If fbRates contains cleanBase, then 1 fbBase -> cleanBase is fbRates[cleanBase]
          const fbToBase = fbRates[cleanBase]
          if (Number.isFinite(fbToBase) && fbToBase !== 0) {
            // 1 cleanBase = 1 / fbToBase fbBase
            // so cleanBase -> X = (fbBase -> X) / (fbBase -> cleanBase)
            for (const [k, v] of Object.entries(fbRates)) {
              if (!Number.isFinite(v)) continue
              fallbackRatesForBase[normalizeCode(k)] = v / fbToBase
            }
            fallbackRatesForBase[fbBase] = 1 / fbToBase
            fallbackRatesForBase[cleanBase] = 1
          } else {
            // cannot convert properly, just use as is (still better than nothing)
            for (const [k, v] of Object.entries(fbRates)) {
              if (!Number.isFinite(v)) continue
              fallbackRatesForBase[normalizeCode(k)] = v
            }
          }
        }

        // 4) Build union rows: API first, fill missing from fallback.
        const apiRates = apiSnap?.rates ?? {}
        const allCodes = new Set<string>([
          ...Object.keys(fallbackRatesForBase).map(normalizeCode),
          ...Object.keys(apiRates).map(normalizeCode),
        ])

        // ensure base is included (rate 1)
        allCodes.add(cleanBase)

        const outRows: FxRow[] = []
        for (const ccy of Array.from(allCodes)) {
          if (!ccy) continue
          if (ccy === cleanBase) {
            outRows.push({ ccy, rate: 1, source: "api" })
            continue
          }

          const apiRate = apiRates[ccy]
          if (Number.isFinite(apiRate)) {
            outRows.push({ ccy, rate: Number(apiRate), source: "api" })
            continue
          }

          const fbRate = fallbackRatesForBase[ccy]
          if (Number.isFinite(fbRate)) {
            outRows.push({ ccy, rate: Number(fbRate), source: "mock" })
          }
        }

        // sort stable in hook
        outRows.sort((a, b) => a.ccy.localeCompare(b.ccy))

        const effectiveSnap: FxSnapshot = {
          base: cleanBase,
          date: apiSnap?.date || fallback.date || "",
          rates: outRows.reduce<Record<string, number>>((acc, r) => {
            acc[r.ccy] = r.rate
            return acc
          }, {}),
        }

        if (!alive) return
        setSnapshot(effectiveSnap)
        setRows(outRows)
        setError(null)
      } catch (e) {
        if (!alive) return
        setError(e)
        setSnapshot(null)
        setRows([])
      } finally {
        if (!alive) return
        setIsLoading(false)
      }
    }

    run()
    return () => {
      alive = false
    }
  }, [base])

  return { snapshot, rows, isLoading, error }
}

/* Market indicators */

type MarketIndicatorPoint = {
  symbol: string
  price: number
  changePct: number
  history?: number[]
}

type MarketIndicators = {
  stocks: MarketIndicatorPoint[]
  crypto: MarketIndicatorPoint[]
}

type MarketIndicatorsApi = {
  stocks: Array<{
    symbol: string
    price: number
    change?: number
    changePercent?: number
    sparkline?: number[]
  }>
  crypto: Array<{
    symbol: string
    price: number
    change?: number
    changePercent?: number
    sparkline?: number[]
  }>
}

export function useMarketIndicators() {
  const [data, setData] = React.useState<MarketIndicators | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<unknown>(null)

  React.useEffect(() => {
    let alive = true

    async function run() {
      setIsLoading(true)
      setError(null)

      try {
        const res = await fetch("/mocks/market-indicators.json", { cache: "no-store" })
        if (!res.ok) throw new Error("Failed to load market indicators")

        const json = (await res.json()) as MarketIndicatorsApi

        const normalize = (arr: MarketIndicatorsApi["stocks"]): MarketIndicatorPoint[] =>
          (arr ?? [])
            .filter(Boolean)
            .map((x) => ({
              symbol: String(x.symbol ?? ""),
              price: Number(x.price ?? 0),
              changePct: Number(x.changePercent ?? 0),
              history: Array.isArray(x.sparkline) ? x.sparkline.map((n) => Number(n)).filter(Number.isFinite) : [],
            }))
            .filter((x) => x.symbol)

        const next: MarketIndicators = {
          stocks: normalize(json.stocks),
          crypto: normalize(json.crypto),
        }

        if (!alive) return
        setData(next)
      } catch (e) {
        if (!alive) return
        setError(e)
        setData(null)
      } finally {
        if (!alive) return
        setIsLoading(false)
      }
    }

    run()
    return () => {
      alive = false
    }
  }, [])

  return { data, isLoading, error }
}
