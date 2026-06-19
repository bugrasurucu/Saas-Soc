"use client";

import { useEffect, useState } from "react";
import type { AuditEntry } from "@/lib/api";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search } from "lucide-react";

export function AuditExplorer({ initialJobId }: { initialJobId?: string }) {
  const [jobId, setJobId] = useState(initialJobId || "");
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialJobId) loadTrail(initialJobId);
  }, [initialJobId]);

  async function loadTrail(id: string) {
    setLoading(true);
    setError("");
    try {
      setEntries(await api.auditTrail(id.trim()));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load audit trail");
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="border-border/60 bg-card shadow-sm">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              placeholder="Investigation job UUID"
              className="h-9 pl-8 font-mono text-xs"
            />
          </div>
          <Button
            onClick={() => loadTrail(jobId)}
            disabled={!jobId || loading}
            size="sm"
            className="h-9 shrink-0 px-4 text-xs"
          >
            {loading ? "Loading…" : "Load trail"}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      <ScrollArea className="h-[calc(100vh-16rem)]">
        <div className="space-y-3 pr-4">
          {entries.map((entry, i) => (
            <Card key={i} className="border-border/60 bg-card shadow-sm">
              <CardContent className="space-y-2.5 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="h-5 font-mono text-[10px]">
                    Step {entry.step}
                  </Badge>
                  <span className="text-sm font-medium">{entry.agent_id}</span>
                  <span className="text-xs text-muted-foreground">{entry.action}</span>
                  {entry.tool_called && (
                    <code className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      {entry.tool_called}
                    </code>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{entry.reasoning}</p>
              </CardContent>
            </Card>
          ))}
          {!loading && entries.length === 0 && jobId && !error && (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No audit entries for this job.
            </p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
