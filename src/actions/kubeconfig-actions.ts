"use server";

import { readKubeConfig, saveKubeConfig, buildTableRows, validateKubeConfig, type ValidationIssue } from "@/lib/kubeconfig";
import type { ContextTableRow } from "@/lib/types";
import fs from "fs/promises";
import path from "path";
import yaml from "js-yaml";

type ActionResult<T = void> = { success: true; data: T } | { success: false; error: string };

export async function getKubeConfig(): Promise<
  ActionResult<{ rows: ContextTableRow[]; currentContext: string }>
> {
  try {
    const config = await readKubeConfig();
    const rows = buildTableRows(config);
    return {
      success: true,
      data: { rows, currentContext: config["current-context"] || "" },
    };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function deleteContext(contextName: string): Promise<ActionResult> {
  try {
    const config = await readKubeConfig();

    const contextIndex = config.contexts.findIndex((c) => c.name === contextName);
    if (contextIndex === -1) {
      return { success: false, error: `Context "${contextName}" not found` };
    }

    const ctx = config.contexts[contextIndex];
    const clusterName = ctx.context.cluster;
    const userName = ctx.context.user;

    config.contexts.splice(contextIndex, 1);

    const clusterUsedElsewhere = config.contexts.some(
      (c) => c.context.cluster === clusterName
    );
    if (!clusterUsedElsewhere) {
      config.clusters = config.clusters.filter((c) => c.name !== clusterName);
    }

    const userUsedElsewhere = config.contexts.some(
      (c) => c.context.user === userName
    );
    if (!userUsedElsewhere) {
      config.users = config.users.filter((u) => u.name !== userName);
    }

    if (config["current-context"] === contextName) {
      config["current-context"] = config.contexts[0]?.name || "";
    }

    await saveKubeConfig(config);
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function renameContext(
  oldName: string,
  newName: string
): Promise<ActionResult> {
  try {
    if (!newName.trim()) {
      return { success: false, error: "New name cannot be empty" };
    }

    const config = await readKubeConfig();

    const duplicate = config.contexts.find((c) => c.name === newName);
    if (duplicate) {
      return { success: false, error: `Context "${newName}" already exists` };
    }

    const context = config.contexts.find((c) => c.name === oldName);
    if (!context) {
      return { success: false, error: `Context "${oldName}" not found` };
    }

    context.name = newName;

    if (config["current-context"] === oldName) {
      config["current-context"] = newName;
    }

    await saveKubeConfig(config);
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function validateConfig(): Promise<ActionResult<{ issues: ValidationIssue[] }>> {
  const kubeconfigPath =
    process.env.KUBECONFIG || path.join(process.env.HOME || "~", ".kube", "config");

  try {
    await fs.access(kubeconfigPath);
  } catch {
    return { success: false, error: `File not found: ${kubeconfigPath}` };
  }

  let raw: string;
  try {
    raw = await fs.readFile(kubeconfigPath, "utf-8");
  } catch (e) {
    return { success: false, error: `Cannot read file: ${(e as Error).message}` };
  }

  let parsed: unknown;
  try {
    parsed = yaml.load(raw);
  } catch (e) {
    return { success: false, error: `YAML syntax error: ${(e as Error).message}` };
  }

  if (!parsed || typeof parsed !== "object") {
    return { success: false, error: "Kubeconfig is empty or not a valid YAML object" };
  }

  const config = parsed as import("@/lib/types").KubeConfig;
  const issues = validateKubeConfig(config);

  return { success: true, data: { issues } };
}
