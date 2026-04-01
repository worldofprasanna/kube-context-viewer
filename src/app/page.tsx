import { getKubeConfig } from "@/actions/kubeconfig-actions";
import { KubeConfigTable } from "@/components/kubeconfig-table";
import { Terminal } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const result = await getKubeConfig();

  return (
    <div className="min-h-screen dot-grid">
      <header className="border-b border-border/50 scan-lines">
        <div className="container mx-auto max-w-5xl px-6 py-8">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
              <Terminal className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                kubeconfig
                <span className="text-primary ml-1">viewer</span>
              </h1>
              <p className="text-xs text-muted-foreground tracking-wider uppercase mt-0.5">
                ~/.kube/config
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-6 py-8">
        {result.success ? (
          <KubeConfigTable initialRows={result.data.rows} />
        ) : (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
            <p className="text-sm text-destructive font-semibold tracking-wide uppercase">
              Error reading kubeconfig
            </p>
            <p className="text-sm text-muted-foreground mt-2 font-mono">
              {result.error}
            </p>
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-border/30 py-4">
        <div className="container mx-auto max-w-5xl px-6">
          <p className="text-[10px] text-muted-foreground/50 tracking-widest uppercase">
            Local tool &middot; Changes backed up before every write
          </p>
        </div>
      </footer>
    </div>
  );
}
