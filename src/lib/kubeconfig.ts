import fs from "fs/promises";
import path from "path";
import yaml from "js-yaml";
import type { KubeConfig, ContextTableRow } from "./types";

const KUBECONFIG_PATH =
  process.env.KUBECONFIG || path.join(process.env.HOME || "~", ".kube", "config");

export async function readKubeConfig(): Promise<KubeConfig> {
  const content = await fs.readFile(KUBECONFIG_PATH, "utf-8");
  const config = yaml.load(content) as KubeConfig;
  if (!config || !config.contexts) {
    throw new Error("Invalid kubeconfig: missing contexts");
  }
  return config;
}

export async function backupKubeConfig(): Promise<string> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = `${KUBECONFIG_PATH}.backup.${timestamp}`;
  await fs.copyFile(KUBECONFIG_PATH, backupPath);
  return backupPath;
}

export async function saveKubeConfig(config: KubeConfig): Promise<void> {
  await backupKubeConfig();
  const content = yaml.dump(config, {
    lineWidth: -1,
    noRefs: true,
    sortKeys: false,
  });
  await fs.writeFile(KUBECONFIG_PATH, content, "utf-8");
}

export function parseArnDetails(arn: string): {
  region: string;
  account: string;
  clusterName: string;
} {
  const match = arn.match(
    /^arn:aws:eks:([^:]+):([^:]+):cluster\/(.+)$/
  );
  if (match) {
    return { region: match[1], account: match[2], clusterName: match[3] };
  }
  return { region: "", account: "", clusterName: "" };
}

function extractShortName(name: string): string {
  const arnDetails = parseArnDetails(name);
  if (arnDetails.clusterName) {
    return arnDetails.clusterName;
  }
  const parts = name.split("/");
  return parts[parts.length - 1] || name;
}

function extractRegion(clusterName: string, server: string): string {
  const arnDetails = parseArnDetails(clusterName);
  if (arnDetails.region) return arnDetails.region;

  const serverMatch = server.match(/\.([a-z]+-[a-z]+-\d+)\.eks\.amazonaws\.com/);
  if (serverMatch) return serverMatch[1];

  return "";
}

export function buildTableRows(config: KubeConfig): ContextTableRow[] {
  const currentContext = config["current-context"] || "";

  return config.contexts.map((ctx) => {
    const cluster = config.clusters?.find((c) => c.name === ctx.context.cluster);
    const server = cluster?.cluster?.server || "";

    return {
      contextName: ctx.name,
      clusterName: ctx.context.cluster,
      clusterShortName: extractShortName(ctx.context.cluster),
      userName: ctx.context.user,
      server,
      region: extractRegion(ctx.context.cluster, server),
      isCurrent: ctx.name === currentContext,
      namespace: ctx.context.namespace || "",
    };
  });
}
