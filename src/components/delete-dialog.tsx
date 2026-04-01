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
  clusterShortName: string;
  userName: string;
  userShortName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

export function DeleteDialog({
  contextName,
  clusterName,
  clusterShortName,
  userName,
  userShortName,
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
      <DialogContent className="sm:max-w-lg bg-card border-border/60">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 border border-destructive/20">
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
        <div className="rounded-md bg-background/50 border border-border/40 p-3 text-xs font-mono overflow-hidden">
          <div className="grid grid-cols-[56px_1fr] gap-x-3 gap-y-2">
            <span className="text-muted-foreground/60">context</span>
            <span className="text-foreground/90 break-all">{contextName}</span>

            <span className="text-muted-foreground/60">cluster</span>
            <div className="min-w-0">
              <span className="text-foreground/90">{clusterShortName}</span>
              {clusterShortName !== clusterName && (
                <p className="text-[10px] text-muted-foreground/40 break-all mt-0.5">{clusterName}</p>
              )}
            </div>

            <span className="text-muted-foreground/60">user</span>
            <div className="min-w-0">
              <span className="text-foreground/90">{userShortName}</span>
              {userShortName !== userName && (
                <p className="text-[10px] text-muted-foreground/40 break-all mt-0.5">{userName}</p>
              )}
            </div>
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
