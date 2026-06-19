/** Agent base URL: server calls agent directly; browser uses same-origin proxy. */
function agentBase(): string {
  if (typeof window === "undefined") {
    const direct = process.env.AGENT_API_URL || "http://localhost:8000";
    return `${direct}/api/v1`;
  }
  return process.env.NEXT_PUBLIC_AGENT_API_URL || "/api/agent";
}

function agentHeaders(extra?: HeadersInit): HeadersInit {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (typeof window === "undefined" && process.env.AGENT_API_KEY) {
    headers["X-Api-Key"] = process.env.AGENT_API_KEY;
  }
  if (extra) {
    return { ...headers, ...(extra as Record<string, string>) };
  }
  return headers;
}

function withTenant(path: string, tenantId?: string): string {
  if (!tenantId) return path;
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}tenant_id=${tenantId}`;
}

export async function fetchAgent<T>(
  path: string,
  init?: RequestInit & { tenantId?: string },
): Promise<T> {
  const { tenantId, ...rest } = init ?? {};
  const isServer = typeof window === "undefined";
  const url = `${agentBase()}${withTenant(path, tenantId)}`;
  const res = await fetch(url, {
    ...rest,
    headers: agentHeaders(rest.headers),
    ...(isServer ? { cache: "no-store" } : { cache: "no-store" }),
  });
  if (!res.ok) {
    const err = new Error(`Agent API error: ${res.status}`);
    (err as Error & { status: number }).status = res.status;
    throw err;
  }
  return res.json();
}

export interface Metrics {
  investigation_completion_rate: number;
  false_positive_rate: number;
  alerts_ingested: number;
  total_llm_tokens: number;
  total_llm_cost_usd: number;
  p95_latency_ms: number;
  error_rate: number;
}

export interface Investigation {
  id: string;
  alert_id: string;
  status: string;
  verdict: string | null;
  created_at: string | null;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
}

export interface BillingInfo {
  tenant_id: string;
  subscription_status: string;
  investigation_quota_monthly: number;
  investigations_used_period: number;
  investigations_remaining: number;
  quota_period_start: string | null;
  stripe_current_period_end: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  billing_enforcement: boolean;
}

export interface AuditEntry {
  step: number;
  agent_id: string;
  action: string;
  tool_called: string | null;
  reasoning: string;
  timestamp: string;
}

export interface PlatformStatus {
  service: string;
  capabilities: {
    anthropic_llm: boolean;
    billing_enforcement: boolean;
    write_mcp: boolean;
    worker_mode: string;
  };
}

export const api = {
  platformStatus: () => fetchAgent<PlatformStatus>("/platform/status"),
  metrics: (tenantId?: string) => fetchAgent<Metrics>("/metrics", { tenantId }),
  investigations: (tenantId?: string) => fetchAgent<Investigation[]>("/investigations", { tenantId }),
  tenants: () => fetchAgent<Tenant[]>("/tenants"),
  integrations: (tenantId: string) =>
    fetchAgent<Array<{ id: string; type: string; config: Record<string, unknown> }>>(
      `/tenants/${tenantId}/integrations`,
    ),
  auditTrail: (jobId: string, tenantId?: string) =>
    fetchAgent<AuditEntry[]>(`/investigations/${jobId}/audit`, { tenantId }),
  rules: (tenantId?: string) => fetchAgent<Record<string, unknown>>("/rules", { tenantId }),
  rulesYaml: (tenantId?: string) => fetchAgent<{ yaml: string }>("/rules/yaml", { tenantId }),
  billing: (tenantId?: string) =>
    fetchAgent<BillingInfo>(`/billing${tenantId ? `?tenant_id=${tenantId}` : ""}`),
  createTenant: (name: string, slug: string) =>
    fetchAgent<Tenant>("/tenants", {
      method: "POST",
      body: JSON.stringify({ name, slug }),
    }),
  createIntegration: (tenantId: string, type: string, config: Record<string, unknown>) =>
    fetchAgent<{ id: string; type: string; updated?: boolean }>(`/tenants/${tenantId}/integrations`, {
      method: "POST",
      body: JSON.stringify({ type, config }),
    }),
};
