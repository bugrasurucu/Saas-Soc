"use client";

import { useState } from "react";
import { Loader2, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const INTEGRATION_TYPES = [
  {
    type: "wazuh",
    label: "Wazuh",
    placeholder: '{"api_url": "https://wazuh:55000", "username": "wazuh", "password": ""}',
  },
  {
    type: "thehive",
    label: "TheHive",
    placeholder: '{"url": "https://thehive.example", "api_key": "YOUR_TOKEN"}',
  },
  {
    type: "jira",
    label: "Jira",
    placeholder:
      '{"base_url": "https://company.atlassian.net", "email": "you@company.com", "api_token": "...", "issue_key": "SEC-1"}',
  },
] as const;

export function IntegrationsForm({ tenantId }: { tenantId: string }) {
  const [type, setType] = useState("wazuh");
  const [configJson, setConfigJson] = useState('{"api_url": ""}');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    setStatus(null);
    try {
      const config = JSON.parse(configJson);
      const res = await fetch(`/api/agent/tenants/${tenantId}/integrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, config }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.detail || "Save failed");
        return;
      }
      setStatus(`Saved ${data.type} integration`);
    } catch {
      setStatus("Invalid JSON config");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Plug className="h-4 w-4" />
          Integrations
        </CardTitle>
        <CardDescription>Wire SIEM and ticketing credentials for this tenant.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            const tpl = INTEGRATION_TYPES.find((t) => t.type === e.target.value);
            if (tpl) setConfigJson(tpl.placeholder);
          }}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          {INTEGRATION_TYPES.map((t) => (
            <option key={t.type} value={t.type}>
              {t.label}
            </option>
          ))}
        </select>
        <textarea
          value={configJson}
          onChange={(e) => setConfigJson(e.target.value)}
          className="min-h-[100px] w-full rounded-md border border-border bg-muted/20 p-2 font-mono text-xs"
        />
        <Button size="sm" disabled={loading} onClick={save}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Save integration
        </Button>
        {status && <p className="text-sm text-muted-foreground">{status}</p>}
      </CardContent>
    </Card>
  );
}
