"use client";

import { useState, useMemo, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, RefreshCw, Circle, Hash, Layers, MapPin, Activity, Wrench, ArrowUp, ArrowDown, ArrowUpDown, ShieldCheck, CircleAlert, TriangleAlert, CheckCircle2, X } from "lucide-react";
import { RenameDialog } from "./rename-dialog";
import { DeleteDialog } from "./delete-dialog";
import { getKubeConfig, validateConfig } from "@/actions/kubeconfig-actions";
import type { ValidationIssue } from "@/lib/kubeconfig";
import type { ContextTableRow } from "@/lib/types";

type SortKey = "contextName" | "clusterShortName" | "region" | "status";
type SortDir = "asc" | "desc";

interface KubeConfigTableProps {
  initialRows: ContextTableRow[];
}

export function KubeConfigTable({ initialRows }: KubeConfigTableProps) {
  const [rows, setRows] = useState(initialRows);
  const [isRefreshing, startRefresh] = useTransition();
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const [renameTarget, setRenameTarget] = useState<ContextTableRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContextTableRow | null>(null);
  const [isValidating, startValidation] = useTransition();
  const [validationResult, setValidationResult] = useState<{ issues: ValidationIssue[] } | { error: string } | null>(null);

  function refresh() {
    startRefresh(async () => {
      const result = await getKubeConfig();
      if (result.success) {
        setRows(result.data.rows);
      }
    });
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      if (sortDir === "asc") {
        setSortDir("desc");
      } else {
        setSortKey(null);
        setSortDir("asc");
      }
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;

    return [...rows].sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      if (sortKey === "status") {
        aVal = a.isCurrent ? 0 : 1;
        bVal = b.isCurrent ? 0 : 1;
      } else {
        aVal = a[sortKey].toLowerCase();
        bVal = b[sortKey].toLowerCase();
      }

      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [rows, sortKey, sortDir]);

  function validate() {
    startValidation(async () => {
      const result = await validateConfig();
      if (result.success) {
        setValidationResult({ issues: result.data.issues });
      } else {
        setValidationResult({ error: result.error });
      }
    });
  }

  const existingNames = rows.map((r) => r.contextName);

  function SortIcon({ columnKey }: { columnKey: SortKey }) {
    if (sortKey !== columnKey) return <ArrowUpDown className="h-3 w-3 opacity-0 group-hover/header:opacity-100 transition-opacity" />;
    if (sortDir === "asc") return <ArrowUp className="h-3 w-3 text-primary" />;
    return <ArrowDown className="h-3 w-3 text-primary" />;
  }

  return (
    <div className="space-y-6">
      {/* toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
            Contexts
          </span>
          <span className="flex h-5 min-w-5 items-center justify-center rounded bg-primary/15 px-1.5 text-[11px] font-bold text-primary tabular-nums">
            {rows.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 text-xs border-border/60 bg-card/50 hover:bg-card hover:border-primary/30 hover:text-primary transition-all"
            onClick={validate}
            disabled={isValidating}
          >
            <ShieldCheck className={`h-3 w-3 ${isValidating ? "animate-pulse" : ""}`} />
            {isValidating ? "Validating" : "Validate"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 text-xs border-border/60 bg-card/50 hover:bg-card hover:border-primary/30 hover:text-primary transition-all"
            onClick={refresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "Syncing" : "Refresh"}
          </Button>
        </div>
      </div>

      {/* validation results */}
      {validationResult && (
        <div className="rounded-lg border bg-card/80 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/40 bg-secondary/30">
            <div className="flex items-center gap-2">
              {"error" in validationResult ? (
                <>
                  <CircleAlert className="h-4 w-4 text-destructive" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-destructive">Validation Failed</span>
                </>
              ) : validationResult.issues.some((i) => i.level === "error") ? (
                <>
                  <CircleAlert className="h-4 w-4 text-destructive" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-destructive">
                    {validationResult.issues.filter((i) => i.level === "error").length} error{validationResult.issues.filter((i) => i.level === "error").length !== 1 ? "s" : ""}
                    {validationResult.issues.some((i) => i.level === "warning") && (
                      <span className="text-muted-foreground font-normal">
                        {" "}&middot; {validationResult.issues.filter((i) => i.level === "warning").length} warning{validationResult.issues.filter((i) => i.level === "warning").length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </span>
                </>
              ) : validationResult.issues.length > 0 ? (
                <>
                  <TriangleAlert className="h-4 w-4 text-amber-500" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                    {validationResult.issues.length} warning{validationResult.issues.length !== 1 ? "s" : ""}
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">Valid</span>
                </>
              )}
            </div>
            <button
              className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              onClick={() => setValidationResult(null)}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {"error" in validationResult ? (
            <div className="px-4 py-3">
              <p className="text-sm font-mono text-destructive">{validationResult.error}</p>
            </div>
          ) : validationResult.issues.length > 0 ? (
            <div className="divide-y divide-border/30">
              {validationResult.issues.map((issue, idx) => (
                <div key={idx} className="flex items-start gap-2.5 px-4 py-2.5">
                  {issue.level === "error" ? (
                    <CircleAlert className="h-3.5 w-3.5 text-destructive mt-0.5 shrink-0" />
                  ) : (
                    <TriangleAlert className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
                  )}
                  <p className="text-xs text-foreground/80">{issue.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Kubeconfig is syntactically correct with no issues found.
              </p>
            </div>
          )}
        </div>
      )}

      {/* column headers */}
      <div className="grid grid-cols-[40px_1fr_1fr_120px_80px_100px] gap-3 px-4 text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/70">
        <div className="flex items-center gap-1"><Hash className="h-3 w-3" /></div>
        <button
          className="group/header flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          onClick={() => handleSort("contextName")}
        >
          <Layers className="h-3 w-3" /> Context <SortIcon columnKey="contextName" />
        </button>
        <button
          className="group/header flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          onClick={() => handleSort("clusterShortName")}
        >
          <Layers className="h-3 w-3" /> Cluster <SortIcon columnKey="clusterShortName" />
        </button>
        <button
          className="group/header flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          onClick={() => handleSort("region")}
        >
          <MapPin className="h-3 w-3" /> Region <SortIcon columnKey="region" />
        </button>
        <button
          className="group/header flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          onClick={() => handleSort("status")}
        >
          <Activity className="h-3 w-3" /> Status <SortIcon columnKey="status" />
        </button>
        <div className="flex items-center gap-1 justify-end"><Wrench className="h-3 w-3" /></div>
      </div>

      {/* rows */}
      <div className="space-y-2">
        {sortedRows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/50 bg-card/30 p-12 text-center">
            <p className="text-sm text-muted-foreground">No contexts found in kubeconfig.</p>
          </div>
        ) : (
          sortedRows.map((row, i) => (
            <div
              key={row.contextName}
              className={`
                row-enter group relative grid grid-cols-[40px_1fr_1fr_120px_80px_100px] gap-3 items-center
                rounded-lg border px-4 py-3 transition-all duration-200
                ${row.isCurrent
                  ? "border-primary/25 bg-primary/[0.03] shadow-sm shadow-primary/10"
                  : "border-border/50 bg-card/80 hover:bg-card hover:border-border hover:shadow-sm"
                }
              `}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {/* row number */}
              <span className="text-xs tabular-nums text-muted-foreground/50 font-medium">
                {String(i + 1).padStart(2, "0")}
              </span>

              {/* context name */}
              <div className="min-w-0">
                <p
                  className="text-sm font-medium truncate text-foreground/90"
                  title={row.contextName}
                >
                  {row.contextName}
                </p>
              </div>

              {/* cluster short name */}
              <div className="min-w-0">
                <p
                  className="text-sm truncate text-muted-foreground"
                  title={row.clusterName}
                >
                  {row.clusterShortName}
                </p>
              </div>

              {/* region */}
              <div>
                {row.region ? (
                  <span className="inline-flex items-center rounded bg-secondary/80 px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-inset ring-border/50">
                    {row.region}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground/30">&mdash;</span>
                )}
              </div>

              {/* status */}
              <div>
                {row.isCurrent ? (
                  <span className="glow-pulse inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary ring-1 ring-inset ring-primary/25">
                    <Circle className="h-2 w-2 fill-primary" />
                    Live
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/40">
                    <Circle className="h-2 w-2" />
                    Idle
                  </span>
                )}
              </div>

              {/* actions */}
              <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                <button
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  onClick={() => setRenameTarget(row)}
                  title="Rename"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  onClick={() => setDeleteTarget(row)}
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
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
          clusterShortName={deleteTarget.clusterShortName}
          userName={deleteTarget.userName}
          userShortName={deleteTarget.userShortName}
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          onDeleted={refresh}
        />
      )}
    </div>
  );
}
