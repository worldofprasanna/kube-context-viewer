"use client";

import { useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle } from "lucide-react";
import { deleteContext } from "@/actions/kubeconfig-actions";
import { toast } from "sonner";

interface DeleteDialogProps {
  contextName: string;
  clusterName: string;
  userName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

export function DeleteDialog({
  contextName,
  clusterName,
  userName,
  open,
  onOpenChange,
  onDeleted,
}: DeleteDialogProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteContext(contextName);
      if (result.success) {
        toast.success(`Deleted context "${contextName}"`);
        onOpenChange(false);
        onDeleted();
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
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-destructive/10 border border-destructive/20">
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
            <div>
              <DialogTitle className="text-base">Delete Context</DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                This action will remove resources from your kubeconfig.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="space-y-1.5 rounded-md bg-background/50 border border-border/40 p-3 text-xs font-mono">
          <div className="flex gap-2">
            <span className="text-muted-foreground/60 w-16 shrink-0">context</span>
            <span className="text-foreground/90 truncate">{contextName}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-muted-foreground/60 w-16 shrink-0">cluster</span>
            <span className="text-foreground/90 truncate">{clusterName}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-muted-foreground/60 w-16 shrink-0">user</span>
            <span className="text-foreground/90 truncate">{userName}</span>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground/50 leading-relaxed">
          Cluster and user entries removed only if no other context references them.
          A backup is created before any changes.
        </p>
        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            className="border-border/60"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={isPending}
            className="gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
