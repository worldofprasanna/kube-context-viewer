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

export interface ValidationIssue {
  level: "error" | "warning";
  message: string;
}

export function validateKubeConfig(config: KubeConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // required top-level fields
  if (config.apiVersion !== "v1") {
    issues.push({ level: "error", message: `Expected apiVersion "v1", got "${config.apiVersion || "(missing)"}"` });
  }
  if (config.kind !== "Config") {
    issues.push({ level: "error", message: `Expected kind "Config", got "${config.kind || "(missing)"}"` });
  }
  if (!config.contexts || !Array.isArray(config.contexts)) {
    issues.push({ level: "error", message: "Missing or invalid \"contexts\" array" });
    return issues;
  }
  if (!config.clusters || !Array.isArray(config.clusters)) {
    issues.push({ level: "error", message: "Missing or invalid \"clusters\" array" });
  }
  if (!config.users || !Array.isArray(config.users)) {
    issues.push({ level: "error", message: "Missing or invalid \"users\" array" });
  }

  // duplicate names
  const contextNames = config.contexts.map((c) => c.name);
  const dupeContexts = contextNames.filter((n, i) => contextNames.indexOf(n) !== i);
  for (const name of new Set(dupeContexts)) {
    issues.push({ level: "error", message: `Duplicate context name: "${name}"` });
  }

  const clusterNames = (config.clusters || []).map((c) => c.name);
  const dupeClusters = clusterNames.filter((n, i) => clusterNames.indexOf(n) !== i);
  for (const name of new Set(dupeClusters)) {
    issues.push({ level: "error", message: `Duplicate cluster name: "${name}"` });
  }

  const userNames = (config.users || []).map((u) => u.name);
  const dupeUsers = userNames.filter((n, i) => userNames.indexOf(n) !== i);
  for (const name of new Set(dupeUsers)) {
    issues.push({ level: "error", message: `Duplicate user name: "${name}"` });
  }

  // context references
  for (const ctx of config.contexts) {
    if (!ctx.name) {
      issues.push({ level: "error", message: "Context entry with missing name" });
    }
    if (!ctx.context) {
      issues.push({ level: "error", message: `Context "${ctx.name}" has no context body` });
      continue;
    }
    if (ctx.context.cluster && !clusterNames.includes(ctx.context.cluster)) {
      issues.push({ level: "error", message: `Context "${ctx.name}" references unknown cluster "${ctx.context.cluster}"` });
    }
    if (ctx.context.user && !userNames.includes(ctx.context.user)) {
      issues.push({ level: "error", message: `Context "${ctx.name}" references unknown user "${ctx.context.user}"` });
    }
  }

  // current-context
  if (config["current-context"]) {
    if (!contextNames.includes(config["current-context"])) {
      issues.push({ level: "warning", message: `current-context "${config["current-context"]}" does not match any defined context` });
    }
  } else {
    issues.push({ level: "warning", message: "No current-context is set" });
  }

  // orphaned clusters/users
  const referencedClusters = new Set(config.contexts.map((c) => c.context?.cluster).filter(Boolean));
  for (const cluster of config.clusters || []) {
    if (!referencedClusters.has(cluster.name)) {
      issues.push({ level: "warning", message: `Cluster "${cluster.name}" is not referenced by any context` });
    }
  }

  const referencedUsers = new Set(config.contexts.map((c) => c.context?.user).filter(Boolean));
  for (const user of config.users || []) {
    if (!referencedUsers.has(user.name)) {
      issues.push({ level: "warning", message: `User "${user.name}" is not referenced by any context` });
    }
  }

  // cluster entries missing server
  for (const cluster of config.clusters || []) {
    if (!cluster.cluster?.server) {
      issues.push({ level: "warning", message: `Cluster "${cluster.name}" has no server URL` });
    }
  }

  return issues;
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
      userShortName: extractShortName(ctx.context.user),
      server,
      region: extractRegion(ctx.context.cluster, server),
      isCurrent: ctx.name === currentContext,
      namespace: ctx.context.namespace || "",
    };
  });
}
