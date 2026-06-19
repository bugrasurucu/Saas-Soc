"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Radio, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { TenantContext } from "@/lib/auth/tenant";

const SIEM_OPTIONS = [
  { id: "wazuh", label: "Wazuh", port: "9001" },
  { id: "sentinel", label: "Microsoft Sentinel", port: "9002" },
  { id: "splunk", label: "Splunk", port: "9003" },
] as const;

export function OnboardingWizard({ tenant }: { tenant: TenantContext }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [siemType, setSiemType] = useState("wazuh");
  const [wazuhUrl, setWazuhUrl] = useState("");
  const [wazuhUser, setWazuhUser] = useState("");
  const [wazuhPassword, setWazuhPassword] = useState("");
  const [thehiveUrl, setThehiveUrl] = useState("");
  const [thehiveApiKey, setThehiveApiKey] = useState("");
  const [jiraBaseUrl, setJiraBaseUrl] = useState("");
  const [jiraEmail, setJiraEmail] = useState("");
  const [jiraApiToken, setJiraApiToken] = useState("");
  const [jiraIssueKey, setJiraIssueKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function finish() {
    setLoading(true);
    setError(null);
    try {
      const integrations: Array<{ type: string; config: Record<string, string> }> = [];
      if (wazuhUrl) {
        const cfg: Record<string, string> = { api_url: wazuhUrl };
        if (wazuhUser) cfg.username = wazuhUser;
        if (wazuhPassword) cfg.password = wazuhPassword;
        integrations.push({ type: "wazuh", config: cfg });
      }
      if (thehiveUrl) {
        const cfg: Record<string, string> = { url: thehiveUrl };
        if (thehiveApiKey) cfg.api_key = thehiveApiKey;
        integrations.push({ type: "thehive", config: cfg });
      }
      if (jiraBaseUrl) {
        const cfg: Record<string, string> = { base_url: jiraBaseUrl };
        if (jiraEmail) cfg.email = jiraEmail;
        if (jiraApiToken) cfg.api_token = jiraApiToken;
        if (jiraIssueKey) cfg.issue_key = jiraIssueKey;
        integrations.push({ type: "jira", config: cfg });
      }

      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siem_type: siemType, integrations }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Onboarding failed");
      }
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Onboarding failed");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm";
  const labelClass = "block text-xs font-medium text-muted-foreground";

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-8">
      <div className="text-center">
        <Shield className="mx-auto mb-3 h-10 w-10 text-primary" />
        <h1 className="text-2xl font-semibold">Welcome to Saas-Soc</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set up {tenant.tenantName} — step {step} of 3
        </p>
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Choose your SIEM</CardTitle>
            <CardDescription>Alerts ingest via Vector HTTP on the port shown.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {SIEM_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSiemType(opt.id)}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition-colors ${
                  siemType === opt.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"
                }`}
              >
                <Radio className={`h-4 w-4 ${siemType === opt.id ? "text-primary" : "text-muted-foreground"}`} />
                <div>
                  <p className="font-medium">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">POST → :{opt.port}/alerts</p>
                </div>
              </button>
            ))}
            <Button className="w-full" onClick={() => setStep(2)}>
              Continue
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Integration credentials</CardTitle>
            <CardDescription>Optional — ADR-0015 schema; refine later under Tenants.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <fieldset className="space-y-2 rounded-lg border border-border/60 p-3">
              <legend className="px-1 text-xs font-semibold">Wazuh</legend>
              <label className={labelClass}>
                API URL
                <input value={wazuhUrl} onChange={(e) => setWazuhUrl(e.target.value)} placeholder="https://wazuh:55000" className={inputClass} />
              </label>
              <label className={labelClass}>
                Username
                <input value={wazuhUser} onChange={(e) => setWazuhUser(e.target.value)} placeholder="wazuh" className={inputClass} />
              </label>
              <label className={labelClass}>
                Password
                <input type="password" value={wazuhPassword} onChange={(e) => setWazuhPassword(e.target.value)} className={inputClass} />
              </label>
            </fieldset>
            <fieldset className="space-y-2 rounded-lg border border-border/60 p-3">
              <legend className="px-1 text-xs font-semibold">TheHive</legend>
              <label className={labelClass}>
                URL
                <input value={thehiveUrl} onChange={(e) => setThehiveUrl(e.target.value)} placeholder="https://thehive.example" className={inputClass} />
              </label>
              <label className={labelClass}>
                API key
                <input type="password" value={thehiveApiKey} onChange={(e) => setThehiveApiKey(e.target.value)} className={inputClass} />
              </label>
            </fieldset>
            <fieldset className="space-y-2 rounded-lg border border-border/60 p-3">
              <legend className="px-1 text-xs font-semibold">Jira</legend>
              <label className={labelClass}>
                Base URL
                <input value={jiraBaseUrl} onChange={(e) => setJiraBaseUrl(e.target.value)} placeholder="https://company.atlassian.net" className={inputClass} />
              </label>
              <label className={labelClass}>
                Email
                <input value={jiraEmail} onChange={(e) => setJiraEmail(e.target.value)} placeholder="you@company.com" className={inputClass} />
              </label>
              <label className={labelClass}>
                API token
                <input type="password" value={jiraApiToken} onChange={(e) => setJiraApiToken(e.target.value)} className={inputClass} />
              </label>
              <label className={labelClass}>
                Default issue key (comments)
                <input value={jiraIssueKey} onChange={(e) => setJiraIssueKey(e.target.value)} placeholder="SEC-1" className={inputClass} />
              </label>
            </fieldset>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button className="flex-1" onClick={() => setStep(3)}>
                Continue
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Review & launch</CardTitle>
            <CardDescription>Your autonomous SOC control plane will be ready.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                SIEM: <span className="font-medium text-foreground">{siemType}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Tenant: <span className="font-mono text-xs">{tenant.tenantId}</span>
              </li>
            </ul>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button className="flex-1" disabled={loading} onClick={finish}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Complete setup
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
