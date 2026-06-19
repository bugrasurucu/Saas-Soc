import { api } from "@/lib/api";
import { getTenantContext } from "@/lib/auth/tenant";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { RulesEditor } from "./RulesEditor";

export const revalidate = 0;

export default async function RulesPage() {
  const ctx = await getTenantContext();
  let rules;
  let initialYaml = "";
  const rulesAdminSecret = process.env.RULES_ADMIN_SECRET;

  try {
    [rules, { yaml: initialYaml }] = await Promise.all([
      api.rules(ctx.tenantId),
      api.rulesYaml(ctx.tenantId),
    ]);
  } catch {
    rules = { rules: [], default_action: {} };
    initialYaml = "rules: []\ndefault_action:\n  proceed_to_llm: true\n";
  }

  const ruleList = (rules.rules as Array<Record<string, unknown>>) || [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Bounded rules"
        description={`Deterministic YAML for ${ctx.tenantName} — applied before LLM triage.`}
      />

      <RulesEditor
        initialYaml={initialYaml}
        rulesAdminSecret={rulesAdminSecret}
        tenantId={ctx.tenantId}
      />

      <div>
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">Active rules ({ruleList.length})</h2>
        <div className="grid gap-3">
          {ruleList.map((rule) => (
            <Card key={String(rule.id)} className="border-border/60 bg-card shadow-sm">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 p-4 pb-2">
                <div className="space-y-1">
                  <CardTitle className="font-mono text-sm font-medium">{String(rule.id)}</CardTitle>
                  <p className="text-sm text-muted-foreground">{String(rule.description)}</p>
                </div>
                <StatusPill value={String((rule.action as Record<string, unknown>)?.verdict || "needs_review")} />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <pre className="overflow-x-auto rounded-lg border border-border/50 bg-muted/30 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {JSON.stringify(rule.conditions, null, 2)}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
