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
import { Pencil } from "lucide-react";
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
      <DialogContent className="sm:max-w-md bg-card border-border/60">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 border border-primary/20">
              <Pencil className="h-4 w-4 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-base">Rename Context</DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                <span className="text-muted-foreground/70">{contextName}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-2 py-4">
            <Label htmlFor="new-name" className="text-xs uppercase tracking-wider text-muted-foreground">
              New name
            </Label>
            <Input
              id="new-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="bg-background/50 border-border/60 focus:border-primary/40 font-mono text-sm"
              autoFocus
            />
            {isDuplicate && (
              <p className="text-xs text-destructive">
                A context with this name already exists.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-border/60"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending || isDuplicate || isEmpty}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPending ? "Renaming..." : "Rename"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
