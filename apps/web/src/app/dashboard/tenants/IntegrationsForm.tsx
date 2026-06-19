"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";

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

function configForType(type: string, saved: Record<string, Record<string, unknown>>): string {
  if (saved[type]) {
    return JSON.stringify(saved[type], null, 2);
  }
  const tpl = INTEGRATION_TYPES.find((t) => t.type === type);
  return tpl?.placeholder ?? "{}";
}

export function IntegrationsForm({ tenantId }: { tenantId: string }) {
  const [type, setType] = useState("wazuh");
  const [configJson, setConfigJson] = useState('{"api_url": ""}');
  const [saved, setSaved] = useState<Record<string, Record<string, unknown>>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(true);

  const reload = useCallback(async () => {
    const rows = await api.integrations(tenantId);
    const map: Record<string, Record<string, unknown>> = {};
    for (const row of rows) {
      map[row.type] = row.config;
    }
    setSaved(map);
    return map;
  }, [tenantId]);

  useEffect(() => {
    void (async () => {
      setLoadingList(true);
      setStatus(null);
      try {
        const map = await reload();
        setConfigJson(configForType("wazuh", map));
      } catch {
        setStatus("Failed to load integrations");
      } finally {
        setLoadingList(false);
      }
    })();
  }, [reload]);

  async function save() {
    setLoading(true);
    setStatus(null);
    try {
      const config = JSON.parse(configJson) as Record<string, unknown>;
      const data = await api.createIntegration(tenantId, type, config);
      setStatus(data.updated ? `Updated ${data.type} integration` : `Saved ${data.type} integration`);
      const map = await reload();
      setConfigJson(configForType(type, map));
    } catch {
      setStatus("Invalid JSON config or save failed");
    } finally {
      setLoading(false);
    }
  }

  const configured = Object.keys(saved);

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
        {loadingList ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : configured.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            Configured: {configured.join(", ")}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">No integrations saved yet.</p>
        )}
        <select
          value={type}
          onChange={(e) => {
            const next = e.target.value;
            setType(next);
            setConfigJson(configForType(next, saved));
          }}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          {INTEGRATION_TYPES.map((t) => (
            <option key={t.type} value={t.type}>
              {t.label}
              {saved[t.type] ? " ✓" : ""}
            </option>
          ))}
        </select>
        <textarea
          value={configJson}
          onChange={(e) => setConfigJson(e.target.value)}
          className="min-h-[100px] w-full rounded-md border border-border bg-muted/20 p-2 font-mono text-xs"
        />
        <Button size="sm" disabled={loading || loadingList} onClick={save}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Save integration
        </Button>
        {status && <p className="text-sm text-muted-foreground">{status}</p>}
      </CardContent>
    </Card>
  );
}
