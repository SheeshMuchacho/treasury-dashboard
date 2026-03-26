import { Card } from "~/components/ui/card"

export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="space-y-4">
      <div className="text-xl font-bold tracking-tight">{title}</div>
      <Card className="p-6">
        <div className="text-sm font-medium">Coming soon</div>
        <div className="mt-1 text-sm text-muted-foreground">
          This page is in the sidebar for navigation, but the UI is not implemented yet.
        </div>
      </Card>
    </div>
  )
}
