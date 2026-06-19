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
  const [thehiveUrl, setThehiveUrl] = useState("");
  const [jiraUrl, setJiraUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function finish() {
    setLoading(true);
    setError(null);
    try {
      const integrations = [];
      if (wazuhUrl) integrations.push({ type: "wazuh", config: { api_url: wazuhUrl } });
      if (thehiveUrl) integrations.push({ type: "thehive", config: { url: thehiveUrl } });
      if (jiraUrl) integrations.push({ type: "jira", config: { url: jiraUrl } });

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
            <CardDescription>Optional — configure ticketing and SIEM API access.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="block text-xs font-medium text-muted-foreground">
              Wazuh API URL
              <input
                value={wazuhUrl}
                onChange={(e) => setWazuhUrl(e.target.value)}
                placeholder="https://wazuh.example:55000"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-muted-foreground">
              TheHive URL
              <input
                value={thehiveUrl}
                onChange={(e) => setThehiveUrl(e.target.value)}
                placeholder="https://thehive.example"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-muted-foreground">
              Jira URL
              <input
                value={jiraUrl}
                onChange={(e) => setJiraUrl(e.target.value)}
                placeholder="https://company.atlassian.net"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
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
