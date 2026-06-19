import { Card, CardContent } from "@/components/ui/card";
import type { Metrics } from "@/lib/api";

export function MetricCards({ metrics }: { metrics: Metrics }) {
  const analystHoursSaved = Math.round(metrics.alerts_ingested * 0.25);
  const roiEstimate = analystHoursSaved * 75;

  const items = [
    { label: "Alerts ingested", value: metrics.alerts_ingested.toLocaleString() },
    {
      label: "Completion rate",
      value: `${(metrics.investigation_completion_rate * 100).toFixed(0)}%`,
    },
    {
      label: "False positive rate",
      value: `${(metrics.false_positive_rate * 100).toFixed(1)}%`,
    },
    { label: "LLM cost", value: `$${metrics.total_llm_cost_usd.toFixed(2)}` },
    { label: "Analyst hrs saved", value: analystHoursSaved.toLocaleString() },
    { label: "Est. ROI", value: `$${roiEstimate.toLocaleString()}` },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => (
        <Card key={item.label} className="border-border/60 bg-card shadow-sm">
          <CardContent className="p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
