import { getKubeConfig } from "@/actions/kubeconfig-actions";
import { KubeConfigTable } from "@/components/kubeconfig-table";

export const dynamic = "force-dynamic";

export default async function Home() {
  const result = await getKubeConfig();

  return (
    <main className="container mx-auto max-w-6xl py-10 px-4">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kubeconfig Viewer</h1>
          <p className="text-muted-foreground">
            Manage your Kubernetes contexts from <code className="text-sm bg-muted px-1 py-0.5 rounded">~/.kube/config</code>
          </p>
        </div>

        {result.success ? (
          <KubeConfigTable initialRows={result.data.rows} />
        ) : (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4">
            <p className="text-sm text-destructive font-medium">
              Failed to load kubeconfig
            </p>
            <p className="text-sm text-muted-foreground mt-1">{result.error}</p>
          </div>
        )}
      </div>
    </main>
  );
}
