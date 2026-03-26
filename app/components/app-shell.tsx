import * as React from "react"
import { AppSidebar } from "./app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "./ui/sidebar"
import { GlobalRouteLoader } from "~/components/global-loader"
import { AppBreadcrumb } from "./app-breadcrumb"

export function AppShell({ children }: { children: React.ReactNode }) {
  const [booting, setBooting] = React.useState(true)

  React.useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 350)
    return () => window.clearTimeout(t)
  }, [])

return (
  <SidebarProvider className="bg-background text-foreground">
    <GlobalRouteLoader forceShow={booting} />
    <AppSidebar />
    <SidebarInset>
      <header className="flex h-14 items-center gap-2 border-b border-border bg-background px-4">
        <SidebarTrigger className="relative" />
        <AppBreadcrumb />
      </header>

      <main className="flex-1 bg-background p-4">{children}</main>
    </SidebarInset>
  </SidebarProvider>
)

}