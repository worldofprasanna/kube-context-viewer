export interface KubeConfigCluster {
  name: string;
  cluster: {
    server: string;
    "certificate-authority-data"?: string;
    [key: string]: unknown;
  };
}

export interface KubeConfigContext {
  name: string;
  context: {
    cluster: string;
    user: string;
    namespace?: string;
  };
}

export interface KubeConfigUser {
  name: string;
  user: {
    [key: string]: unknown;
  };
}

export interface KubeConfig {
  apiVersion: string;
  kind: string;
  "current-context"?: string;
  clusters: KubeConfigCluster[];
  contexts: KubeConfigContext[];
  users: KubeConfigUser[];
  preferences?: Record<string, unknown>;
}

export interface ContextTableRow {
  contextName: string;
  clusterName: string;
  clusterShortName: string;
  userName: string;
  userShortName: string;
  server: string;
  region: string;
  isCurrent: boolean;
  namespace: string;
}
