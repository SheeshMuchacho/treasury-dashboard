import * as React from "react"
import { Switch, SwitchThumb } from "~/components/ui/switch"
import { Label } from "~/components/ui/label"
import { Button } from "~/components/ui/button"
import { AppHeader } from "~/components/app-header"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"

type Props = {
  isEditing: boolean
  setIsEditing: (v: boolean) => void
  resetOpen: boolean
  setResetOpen: (v: boolean) => void
  onReset: () => void
}

export function OverviewControls({
  isEditing,
  setIsEditing,
  resetOpen,
  setResetOpen,
  onReset,
}: Props) {
  const handleReset = () => {
    onReset()
    toast.success("Layout reset", {
      description: "Dashboard widgets restored to default positions",
    })
  }

  return (
    <AppHeader
      title="Dashboard Overview"
      rightSlot={
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-1.5">
            <Label
              htmlFor="edit-mode"
              className="cursor-pointer select-none text-sm font-medium text-muted-foreground"
            >
              {isEditing ? "Editing" : "View only"}
            </Label>

            <Switch
              id="edit-mode"
              checked={isEditing}
              onCheckedChange={setIsEditing}
              className="group inline-flex h-6 w-11 items-center rounded-full border-2 border-transparent bg-input data-[state=checked]:bg-primary"
            >
              <SwitchThumb className="pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
            </Switch>
          </div>

          <Dialog open={resetOpen} onOpenChange={setResetOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                disabled={!isEditing}
                title={!isEditing ? "Turn on editing to reset the layout" : "Reset layout"}
              >
                Reset layout
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reset dashboard layout</DialogTitle>
                <DialogDescription>
                  This will restore the default widget positions and overwrite your saved layout.
                </DialogDescription>
              </DialogHeader>

              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setResetOpen(false)}>
                  Cancel
                </Button>
                <Button type="button" variant="destructive" onClick={handleReset}>
                  Reset
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      }
    />
  )
}
