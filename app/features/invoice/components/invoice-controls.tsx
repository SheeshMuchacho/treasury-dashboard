import * as React from "react"
import { AppHeader } from "~/components/app-header"

type Props = {
  summarySlot: React.ReactNode
}

export function InvoiceControls({ summarySlot }: Props) {
  return <AppHeader title="Invoices" rightSlot={summarySlot} />
}
