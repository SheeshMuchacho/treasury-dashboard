import * as React from "react";
import { useCashflowTimeseries } from "~/lib/queries";
import { cn } from "~/lib/utils";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { WidgetSkeleton } from "../ui/skeleton/widget-skeleton";

type CashflowPoint = { date: string; value: number };

type CashflowScenarios = {
  baseline?: CashflowPoint[];
  conservative?: CashflowPoint[];
  aggressive?: CashflowPoint[];
};

const RANGES = [
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "180D", days: 180 },
];

const SCENARIOS: Array<{ key: keyof CashflowScenarios; label: string }> = [
  { key: "baseline", label: "Baseline" },
  { key: "conservative", label: "Conservative" },
  { key: "aggressive", label: "Aggressive" },
];

function normalizeSeries(raw: unknown): CashflowScenarios {
  if (!raw || typeof raw !== "object") return {};
  const obj = raw as Record<string, unknown>;

  const toPoints = (v: unknown): CashflowPoint[] => {
    if (!Array.isArray(v)) return [];
    return v
      .filter(Boolean)
      .map((x: any) => ({
        date: String(x.date),
        value: Number(x.value),
      }))
      .filter((p) => p.date && Number.isFinite(p.value))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  return {
    baseline: toPoints(obj.baseline),
    conservative: toPoints(obj.conservative),
    aggressive: toPoints(obj.aggressive),
  };
}

function filterByDays(data: CashflowPoint[], days: number): CashflowPoint[] {
  if (!data.length) return [];

  const last = data[data.length - 1];
  const end = new Date(last.date).getTime();
  if (!Number.isFinite(end)) return [];

  const start = end - days * 24 * 60 * 60 * 1000;

  return data.filter((d) => {
    const t = new Date(d.date).getTime();
    return Number.isFinite(t) && t >= start && t <= end;
  });
}

function formatMoney(v: number) {
  return v.toLocaleString();
}

export function CashBalanceChartWidget() {
  const { data, isLoading, error } = useCashflowTimeseries();

  const [range, setRange] = React.useState<number>(90);
  const [scenario, setScenario] =
    React.useState<keyof CashflowScenarios>("baseline");

  const scenarios = React.useMemo(() => normalizeSeries(data), [data]);

  const series = React.useMemo(() => {
    const selected = scenarios[scenario] ?? [];
    if (selected.length) return selected;
    return scenarios.baseline ?? [];
  }, [scenarios, scenario]);

  const filtered = React.useMemo(
    () => filterByDays(series, range),
    [series, range]
  );

  if (isLoading) return <WidgetSkeleton variant="chart" />;
  if (error) return <div className="text-sm text-red-500">Failed to load chart</div>;

  if (!series.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-muted-foreground/20 bg-muted/10 p-6 text-center">
        <div className="text-sm font-medium">No cashflow data</div>
        <div className="mt-1 text-xs text-muted-foreground">
          Expected baseline, conservative, aggressive arrays in cashflow-timeseries.json
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-lg border bg-muted/20 p-1">
          {SCENARIOS.map((s) => (
            <button
              key={s.key}
              onClick={() => setScenario(s.key)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition",
                scenario === s.key
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:bg-background/60"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setRange(r.days)}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition",
                range === r.days
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/40 hover:bg-muted"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 outline-none focus:outline-none">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filtered}>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11 }}
              tickFormatter={(d: string) => d.slice(5)}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v: number) => formatMoney(v)}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "black",
                border: "1px solid hsl(var(--border))",
                borderRadius: 12,
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              }}
              labelStyle={{
                color: "hsl(var(--foreground))",
                fontWeight: 600,
                fontSize: 12,
              }}
              itemStyle={{ color: "hsl(var(--foreground))", fontSize: 11 }}
              formatter={(value: number) => [formatMoney(value as number), "Cash"]}
              labelFormatter={(label: string) => `Date: ${label}`}
            />

            <Line
              type="monotone"
              dataKey="value"
              stroke="white"
              strokeWidth={2}
              isAnimationActive={true}
              dot={{ r: 1 }}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="text-xs text-muted-foreground">
        Hover over the line to inspect daily cash balance values
      </div>
    </div>
  );
}
