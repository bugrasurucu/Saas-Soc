import Link from "next/link";
import { api, Investigation, Metrics } from "@/lib/api";
import { getTenantContext } from "@/lib/auth/tenant";
import { getWebCapabilities } from "@/lib/platform";
import { ChartPanels } from "@/components/dashboard/ChartPanels";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { PlatformStatusBanner } from "@/components/dashboard/PlatformStatusBanner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { ArrowUpRight } from "lucide-react";

export const revalidate = 30;

export default async function DashboardPage() {
  const ctx = await getTenantContext();
  const webCaps = getWebCapabilities();
  let metrics: Metrics;
  let investigations: Investigation[] = [];
  let agentPlatform = null;
  try {
    agentPlatform = await api.platformStatus();
  } catch {
    agentPlatform = null;
  }
  try {
    [metrics, investigations] = await Promise.all([
      api.metrics(ctx.tenantId),
      api.investigations(ctx.tenantId),
    ]);
  } catch {
    metrics = {
      alerts_ingested: 0,
      false_positive_rate: 0,
      total_llm_tokens: 0,
      total_llm_cost_usd: 0,
      p95_latency_ms: 0,
      investigation_completion_rate: 0,
      error_rate: 0,
    };
    investigations = [];
  }

  const recent = investigations.slice(0, 5);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Overview"
        description="Agent performance, ROI signals, and investigation throughput — not a triage console."
      >
        <Button asChild size="sm" variant="outline" className="h-8 text-xs">
          <Link href="/dashboard/investigations">
            All investigations
            <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </PageHeader>

      <PlatformStatusBanner web={webCaps} agent={agentPlatform} />

      <MetricCards metrics={metrics} />
      <ChartPanels investigations={investigations} />

      <Card className="border-border/60 bg-card shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">Recent investigations</CardTitle>
          <Button asChild variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground">
            <Link href="/dashboard/investigations">View all</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2 pb-4">
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No investigations yet. Run{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                ./scripts/ingest-sample-alert.sh
              </code>
            </p>
          ) : (
            recent.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center gap-3 rounded-lg border border-border/50 bg-muted/20 px-3 py-2.5 text-sm"
              >
                <code className="font-mono text-xs text-muted-foreground">{inv.alert_id.slice(0, 8)}…</code>
                <StatusPill value={inv.status} />
                {inv.verdict ? <StatusPill value={inv.verdict} /> : null}
                <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                  {inv.created_at?.slice(0, 16).replace("T", " ") ?? "—"}
                </span>
                <Link
                  href={`/dashboard/audit?job=${inv.id}`}
                  className="text-xs font-medium underline-offset-4 hover:underline"
                >
                  Audit
                </Link>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
