import { type RouteConfig, route } from "@react-router/dev/routes"

export default [
  route("/", "routes/_index.tsx"),
  route("/forecast", "routes/forecast.tsx"),
  route("/reconciliation", "routes/reconciliation.tsx"),
  route("/invoices", "routes/invoices.tsx"),
  route("/fx", "routes/fx.tsx"),

  route("/settings", "routes/settings.tsx"),
  route("/help", "routes/help.tsx"),
  route("/reports", "routes/reports.tsx"),

] satisfies RouteConfig
