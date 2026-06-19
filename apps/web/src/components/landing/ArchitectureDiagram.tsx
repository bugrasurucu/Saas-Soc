"use client";

import {
  ArrowRight,
  Bot,
  Database,
  GitBranch,
  Network,
  Server,
  Shield,
} from "lucide-react";
import { soc } from "@/components/landing/SocTheme";

const pipeline = [
  {
    icon: Shield,
    label: "EDR / SIEM",
    sub: "Wazuh, Sentinel, Splunk",
    color: soc.cyan,
  },
  {
    icon: Network,
    label: "Vector",
    sub: "OCSF normalization",
    color: soc.orange,
  },
  {
    icon: Database,
    label: "ClickHouse",
    sub: "Petabyte-scale telemetry",
    color: "#A78BFA",
  },
  {
    icon: GitBranch,
    label: "LangGraph",
    sub: "Bounded rules → agents",
    color: soc.emerald,
  },
  {
    icon: Bot,
    label: "MCP Gateway",
    sub: "Threat intel, EDR, AD",
    color: "#FBBF24",
  },
  {
    icon: Server,
    label: "Headless output",
    sub: "TheHive, Jira, Sentinel",
    color: "#94A3B8",
  },
];

export function ArchitectureDiagram() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm sm:p-8">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: `linear-gradient(${soc.grid} 1px, transparent 1px), linear-gradient(90deg, ${soc.grid} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-2">
        {pipeline.map((step, i) => (
          <div key={step.label} className="flex flex-1 items-center gap-2 lg:flex-col lg:gap-3">
            <div className="flex flex-1 flex-col items-center rounded-xl border border-white/10 bg-white/5 p-4 text-center transition-colors hover:border-white/20">
              <div
                className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ background: `${step.color}18`, color: step.color }}
              >
                <step.icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-white">{step.label}</p>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">{step.sub}</p>
            </div>
            {i < pipeline.length - 1 && (
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-600 lg:block" />
            )}
            {i < pipeline.length - 1 && (
              <div className="flex justify-center py-1 lg:hidden">
                <ArrowRight className="h-4 w-4 rotate-90 text-slate-600" />
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="relative mt-6 text-center text-xs text-slate-500">
        Every hop is tenant-scoped, auditable, and vendor-neutral via OCSF
      </p>
    </div>
  );
}
