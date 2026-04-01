"use client";

import { useState, useTransition } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RenameDialog } from "./rename-dialog";
import { DeleteDialog } from "./delete-dialog";
import { getKubeConfig } from "@/actions/kubeconfig-actions";
import type { ContextTableRow } from "@/lib/types";

interface KubeConfigTableProps {
  initialRows: ContextTableRow[];
}

export function KubeConfigTable({ initialRows }: KubeConfigTableProps) {
  const [rows, setRows] = useState(initialRows);
  const [isRefreshing, startRefresh] = useTransition();

  const [renameTarget, setRenameTarget] = useState<ContextTableRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContextTableRow | null>(null);

  function refresh() {
    startRefresh(async () => {
      const result = await getKubeConfig();
      if (result.success) {
        setRows(result.data.rows);
      }
    });
  }

  const existingNames = rows.map((r) => r.contextName);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {rows.length} context{rows.length !== 1 ? "s" : ""}
        </p>
        <Button variant="outline" size="sm" onClick={refresh} disabled={isRefreshing}>
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Context Name</TableHead>
              <TableHead>Cluster</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Server</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No contexts found in kubeconfig.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, i) => (
                <TableRow key={row.contextName}>
                  <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                  <TableCell className="font-mono text-sm max-w-[200px] truncate" title={row.contextName}>
                    {row.contextName}
                  </TableCell>
                  <TableCell className="font-mono text-sm" title={row.clusterName}>
                    {row.clusterShortName}
                  </TableCell>
                  <TableCell className="text-sm">{row.region || "—"}</TableCell>
                  <TableCell
                    className="font-mono text-xs max-w-[250px] truncate text-muted-foreground"
                    title={row.server}
                  >
                    {row.server}
                  </TableCell>
                  <TableCell>
                    {row.isCurrent ? (
                      <Badge className="bg-green-600 hover:bg-green-700 text-white">
                        Active
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRenameTarget(row)}
                    >
                      Rename
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(row)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {renameTarget && (
        <RenameDialog
          contextName={renameTarget.contextName}
          suggestedName={renameTarget.clusterShortName || renameTarget.contextName}
          existingNames={existingNames}
          open={!!renameTarget}
          onOpenChange={(open) => !open && setRenameTarget(null)}
          onRenamed={refresh}
        />
      )}

      {deleteTarget && (
        <DeleteDialog
          contextName={deleteTarget.contextName}
          clusterName={deleteTarget.clusterName}
          userName={deleteTarget.userName}
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          onDeleted={refresh}
        />
      )}
    </div>
  );
}
