"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { renameContext } from "@/actions/kubeconfig-actions";
import { toast } from "sonner";

interface RenameDialogProps {
  contextName: string;
  suggestedName: string;
  existingNames: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRenamed: () => void;
}

export function RenameDialog({
  contextName,
  suggestedName,
  existingNames,
  open,
  onOpenChange,
  onRenamed,
}: RenameDialogProps) {
  const [newName, setNewName] = useState(suggestedName);
  const [isPending, startTransition] = useTransition();

  const isDuplicate =
    newName !== contextName && existingNames.includes(newName);
  const isEmpty = !newName.trim();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isDuplicate || isEmpty) return;

    startTransition(async () => {
      const result = await renameContext(contextName, newName.trim());
      if (result.success) {
        toast.success(`Renamed "${contextName}" to "${newName.trim()}"`);
        onOpenChange(false);
        onRenamed();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename Context</DialogTitle>
          <DialogDescription>
            Rename <span className="font-mono text-foreground">{contextName}</span>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-2 py-4">
            <Label htmlFor="new-name">New name</Label>
            <Input
              id="new-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
            />
            {isDuplicate && (
              <p className="text-sm text-destructive">
                A context with this name already exists.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || isDuplicate || isEmpty}>
              {isPending ? "Renaming..." : "Rename"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
