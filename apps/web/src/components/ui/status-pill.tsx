import { cn } from "@/lib/utils";

const variants: Record<string, string> = {
  completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20",
  failed: "bg-red-500/10 text-red-700 dark:text-red-400 ring-red-500/20",
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-amber-500/20",
  running: "bg-blue-500/10 text-blue-700 dark:text-blue-400 ring-blue-500/20",
  false_positive: "bg-muted text-muted-foreground ring-border",
  true_positive: "bg-red-500/10 text-red-700 dark:text-red-400 ring-red-500/20",
  needs_review: "bg-violet-500/10 text-violet-700 dark:text-violet-400 ring-violet-500/20",
};

export function StatusPill({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const label = value.replace(/_/g, " ");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ring-1 ring-inset",
        variants[value] ?? "bg-muted text-muted-foreground ring-border",
        className
      )}
    >
      {label}
    </span>
  );
}
