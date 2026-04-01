"use server";

import { readKubeConfig, saveKubeConfig, buildTableRows } from "@/lib/kubeconfig";
import type { ContextTableRow } from "@/lib/types";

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
