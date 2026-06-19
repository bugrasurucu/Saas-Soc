import { AlertTriangle } from "lucide-react";
import type { WebCapabilities } from "@/lib/platform";

export interface AgentPlatformStatus {
  capabilities?: {
    anthropic_llm?: boolean;
  };
}

export function PlatformStatusBanner({
  web,
  agent,
}: {
  web: WebCapabilities;
  agent: AgentPlatformStatus | null;
}) {
  const gaps: string[] = [];
  if (!web.clerk) gaps.push("Clerk auth");
  if (!web.stripe) gaps.push("Stripe billing");
  if (!agent?.capabilities?.anthropic_llm) gaps.push("Anthropic LLM");

  if (gaps.length === 0) return null;

  return (
    <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <div>
        <p className="font-medium">Demo / partial config mode</p>
        <p className="mt-0.5 text-xs opacity-90">
          Not configured: {gaps.join(", ")}. See{" "}
          <code className="rounded bg-black/5 px-1 dark:bg-white/10">docs/runbooks/staging-secrets.md</code>{" "}
          and run <code className="rounded bg-black/5 px-1 dark:bg-white/10">./scripts/check-staging-config.sh</code>.
        </p>
      </div>
    </div>
  );
}
