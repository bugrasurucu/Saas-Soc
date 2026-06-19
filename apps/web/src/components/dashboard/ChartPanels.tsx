import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Investigation } from "@/lib/api";

const VERDICT_COLORS: Record<string, string> = {
  false_positive: "var(--chart-2)",
  true_positive: "var(--chart-4)",
  needs_review: "var(--chart-3)",
  unknown: "var(--chart-5)",
};

const STATUS_COLORS: Record<string, string> = {
  completed: "var(--chart-2)",
  failed: "var(--chart-4)",
  pending: "var(--chart-3)",
  running: "var(--chart-1)",
};

function countBy<T extends string>(items: Investigation[], pick: (i: Investigation) => T) {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const key = pick(item);
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

function buildVolumeData(investigations: Investigation[]) {
  const byHour: Record<string, number> = {};
  for (const inv of investigations) {
    if (!inv.created_at) continue;
    const hour = inv.created_at.slice(11, 16);
    byHour[hour] = (byHour[hour] || 0) + 1;
  }
  return Object.entries(byHour)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([hour, count]) => ({ hour, count }));
}

function conicGradient(segments: { value: number; color: string }[]) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  let cursor = 0;
  const stops = segments.map((segment) => {
    const start = (cursor / total) * 100;
    cursor += segment.value;
    const end = (cursor / total) * 100;
    return `${segment.color} ${start}% ${end}%`;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

export function ChartPanels({ investigations }: { investigations: Investigation[] }) {
  const verdictData = countBy(investigations, (i) => i.verdict || "unknown");
  const statusData = countBy(investigations, (i) => i.status);
  const volumeData = buildVolumeData(investigations);
  const maxVolume = Math.max(...volumeData.map((d) => d.count), 1);
  const maxStatus = Math.max(...statusData.map((d) => d.value), 1);

  const verdictSegments =
    verdictData.length > 0
      ? verdictData.map((d) => ({
          value: d.value,
          color: VERDICT_COLORS[d.name] ?? VERDICT_COLORS.unknown,
        }))
      : [{ value: 1, color: VERDICT_COLORS.unknown }];

  return (
    <div className="grid gap-4 lg:grid-cols-7">
      <Card className="border-border/60 bg-card shadow-sm lg:col-span-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Investigation volume</CardTitle>
          <CardDescription className="text-xs">Jobs queued over time</CardDescription>
        </CardHeader>
        <CardContent className="pb-4">
          {volumeData.length === 0 ? (
            <p className="flex h-40 items-center justify-center text-xs text-muted-foreground">
              No volume data yet
            </p>
          ) : (
            <div className="flex h-40 items-end gap-2 pt-2">
              {volumeData.map((point) => (
                <div key={point.hour} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] tabular-nums text-muted-foreground">{point.count}</span>
                  <div
                    className="w-full max-w-8 rounded-t bg-chart-1/90 transition-none"
                    style={{ height: `${Math.max(8, (point.count / maxVolume) * 100)}%` }}
                  />
                  <span className="text-[10px] text-muted-foreground">{point.hour}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card shadow-sm lg:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Verdict mix</CardTitle>
          <CardDescription className="text-xs">Triage outcomes</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center pb-4">
          <div
            className="relative h-36 w-36 rounded-full"
            style={{ background: conicGradient(verdictSegments) }}
          >
            <div className="absolute inset-[28%] rounded-full bg-card" />
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1">
            {verdictData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: VERDICT_COLORS[d.name] ?? VERDICT_COLORS.unknown }}
                />
                {d.name.replace(/_/g, " ")} ({d.value})
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card shadow-sm lg:col-span-7">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Pipeline status</CardTitle>
          <CardDescription className="text-xs">Job lifecycle distribution</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pb-4">
          {statusData.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">No status data yet</p>
          ) : (
            statusData.map((row) => (
              <div key={row.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="capitalize text-muted-foreground">{row.name.replace(/_/g, " ")}</span>
                  <span className="tabular-nums font-medium">{row.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(row.value / maxStatus) * 100}%`,
                      background: STATUS_COLORS[row.name] ?? STATUS_COLORS.pending,
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
