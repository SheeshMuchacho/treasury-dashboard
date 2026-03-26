export type WidgetId =
  | "kpi_total_cash"
  | "kpi_7d_burn"
  | "kpi_30d_inflow"
  | "chart_cash_balance"
  | "table_recent_transactions";

export type WidgetDefinition = {
  id: WidgetId;
  title: string;
  defaultW: number;
  defaultH: number;
};

export const WIDGETS: WidgetDefinition[] = [
  { id: "table_recent_transactions", title: "Recent Transactions", defaultW: 6, defaultH: 5 },
  { id: "kpi_total_cash", title: "Total Cash", defaultW: 3, defaultH: 5 },
  { id: "kpi_7d_burn", title: "7 Day Burn", defaultW: 3, defaultH: 5 },
  { id: "kpi_30d_inflow", title: "30 Day Inflow", defaultW: 3, defaultH: 5 },
  { id: "chart_cash_balance", title: "Cash Balance", defaultW: 9, defaultH: 5 },
];
