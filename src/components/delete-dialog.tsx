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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Context</DialogTitle>
          <DialogDescription>
            This will remove the following from your kubeconfig:
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2 text-sm">
          <p>
            <span className="text-muted-foreground">Context:</span>{" "}
            <span className="font-mono">{contextName}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Cluster:</span>{" "}
            <span className="font-mono">{clusterName}</span>
          </p>
          <p>
            <span className="text-muted-foreground">User:</span>{" "}
            <span className="font-mono">{userName}</span>
          </p>
          <p className="text-muted-foreground text-xs pt-2">
            Cluster and user entries will only be removed if no other context references them.
            A backup will be created before any changes.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
