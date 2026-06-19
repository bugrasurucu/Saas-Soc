"use client";

import { useState } from "react";
import { CheckCircle2, FlaskConical, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";

const SAMPLE_EVENT = `{
  "severity_id": 10,
  "src_ip": "192.168.1.100",
  "dst_ip": "10.0.0.5",
  "user_name": "jdoe",
  "alert_rule": "100001",
  "message": "Suspicious process detected"
}`;

type EvaluateResult = {
  matched: boolean;
  proceed_to_llm: boolean;
  result: { rule_id?: string; verdict?: string; reason?: string } | null;
};

export function RulesEditor({
  initialYaml,
  rulesAdminSecret,
  tenantId,
}: {
  initialYaml: string;
  rulesAdminSecret?: string;
  tenantId: string;
}) {
  const tenantQuery = `?tenant_id=${encodeURIComponent(tenantId)}`;
  const [yaml, setYaml] = useState(initialYaml);
  const [eventJson, setEventJson] = useState(SAMPLE_EVENT);
  const [errors, setErrors] = useState<string[]>([]);
  const [valid, setValid] = useState<boolean | null>(null);
  const [evaluateResult, setEvaluateResult] = useState<EvaluateResult | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  async function validate() {
    setLoading("validate");
    setStatus(null);
    try {
      const res = await fetch(`/api/agent/rules/validate${tenantQuery}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ yaml }),
      });
      const data = await res.json();
      setValid(data.valid);
      setErrors(data.errors || []);
      setStatus(data.valid ? `Valid — ${data.rule_count} rules` : "Validation failed");
    } finally {
      setLoading(null);
    }
  }

  async function save() {
    setLoading("save");
    setStatus(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (rulesAdminSecret) {
        headers["X-Rules-Admin-Secret"] = rulesAdminSecret;
      }
      const res = await fetch(`/api/agent/rules${tenantQuery}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ yaml }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.detail || "Save failed");
        return;
      }
      setStatus(`Saved ${data.rule_count} rules`);
      setValid(true);
      setErrors([]);
    } finally {
      setLoading(null);
    }
  }

  async function dryRun() {
    setLoading("evaluate");
    setStatus(null);
    try {
      const event = JSON.parse(eventJson);
      const res = await fetch(`/api/agent/rules/evaluate${tenantQuery}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ yaml, event }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.detail || "Evaluate failed");
        return;
      }
      setEvaluateResult(data);
    } catch {
      setStatus("Invalid sample event JSON");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Rule editor</CardTitle>
          <CardDescription>
            Edit bounded reasoning YAML for this tenant. Validate before save. Changes apply to new
            investigations for this tenant only; other tenants use their own rules or the global default.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            value={yaml}
            onChange={(e) => setYaml(e.target.value)}
            spellCheck={false}
            className="min-h-[320px] w-full rounded-lg border border-border bg-muted/20 p-3 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={loading === "validate"} onClick={validate}>
              {loading === "validate" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              Validate
            </Button>
            <Button size="sm" disabled={loading === "save"} onClick={save}>
              {loading === "save" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save rules
            </Button>
          </div>
          {status && (
            <p className={`text-sm ${valid === false ? "text-destructive" : "text-muted-foreground"}`}>
              {status}
            </p>
          )}
          {errors.length > 0 && (
            <ul className="list-inside list-disc text-sm text-destructive">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Dry-run evaluator</CardTitle>
          <CardDescription>Test YAML against a sample OCSF event without ingesting an alert.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            value={eventJson}
            onChange={(e) => setEventJson(e.target.value)}
            spellCheck={false}
            className="min-h-[120px] w-full rounded-lg border border-border bg-muted/20 p-3 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <Button variant="secondary" size="sm" disabled={loading === "evaluate"} onClick={dryRun}>
            {loading === "evaluate" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FlaskConical className="mr-2 h-4 w-4" />}
            Evaluate
          </Button>
          {evaluateResult && (
            <div className="rounded-lg border border-border/50 bg-muted/20 p-3 text-sm">
              {evaluateResult.matched && evaluateResult.result ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs">{evaluateResult.result.rule_id}</span>
                  <StatusPill value={evaluateResult.result.verdict || "needs_review"} />
                  <span className="text-muted-foreground">{evaluateResult.result.reason}</span>
                </div>
              ) : (
                <p className="text-muted-foreground">
                  No rule matched — investigation would proceed to LLM enrichment (
                  <code className="text-xs">proceed_to_llm</code>).
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
