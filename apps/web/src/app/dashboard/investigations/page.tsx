import Link from "next/link";
import { api, Investigation } from "@/lib/api";
import { getTenantContext } from "@/lib/auth/tenant";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function InvestigationsPage() {
  const ctx = await getTenantContext();
  let investigations: Investigation[] = [];
  try {
    investigations = await api.investigations(ctx.tenantId);
  } catch {
    investigations = [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Investigations"
        description="Autonomous triage jobs — reports published headlessly to TheHive and Jira."
      />

      <Card className="overflow-hidden border-border/60 bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/60">
              <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Alert
              </TableHead>
              <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Verdict
              </TableHead>
              <TableHead className="h-10 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Created
              </TableHead>
              <TableHead className="h-10 w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {investigations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-sm text-muted-foreground">
                  No investigations yet. Run{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                    ./scripts/ingest-sample-alert.sh
                  </code>
                </TableCell>
              </TableRow>
            ) : (
              investigations.map((inv) => (
                <TableRow key={inv.id} className="border-border/40 text-sm">
                  <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                    {inv.alert_id.slice(0, 8)}…
                  </TableCell>
                  <TableCell className="py-3">
                    <StatusPill value={inv.status} />
                  </TableCell>
                  <TableCell className="py-3">
                    {inv.verdict ? (
                      <StatusPill value={inv.verdict} />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="py-3 tabular-nums text-muted-foreground">
                    {inv.created_at?.slice(0, 19).replace("T", " ") ?? "—"}
                  </TableCell>
                  <TableCell className="py-3">
                    <Link
                      href={`/dashboard/audit?job=${inv.id}`}
                      className="text-xs font-medium underline-offset-4 hover:underline"
                    >
                      Audit
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
