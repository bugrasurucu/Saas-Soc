"use client";

import { Activity, Bot, ShieldCheck, Zap } from "lucide-react";
import { StatusPill } from "@/components/ui/status-pill";

const liveEvents = [
  { id: "af52…", status: "completed" as const, label: "Scanner IP → YAML rule closed (no LLM)" },
  { id: "b91c…", status: "running" as const, label: "MCP: AbuseIPDB + related events" },
  { id: "c04e…", status: "needs_review" as const, label: "Lateral movement → Tier-2 queue" },
];

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="absolute -left-2 top-6 z-10 hidden animate-float rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md sm:flex sm:items-center sm:gap-2 lg:-left-6">
        <ShieldCheck className="h-3.5 w-3.5 text-[#22D3EE]" />
        <span className="text-[11px] font-medium text-slate-300">OCSF class 2004</span>
      </div>
      <div className="absolute -right-2 bottom-20 z-10 hidden animate-float-delayed rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md sm:flex sm:items-center sm:gap-2 lg:-right-4">
        <Bot className="h-3.5 w-3.5 text-[#F26522]" />
        <span className="text-[11px] font-medium text-slate-300">4 agent nodes</span>
      </div>
      <div className="absolute -left-4 bottom-8 z-10 hidden animate-float-slow rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md lg:flex lg:items-center lg:gap-2">
        <Zap className="h-3.5 w-3.5 text-amber-400" />
        <span className="text-[11px] font-medium text-slate-300">61% auto-closed</span>
      </div>

      <div className="animate-float-slow overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-sm">
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-1 font-mono text-[10px] text-slate-500">mssp-control-plane</span>
          <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            Live
          </span>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Alerts today", value: "24", delta: "3 tenants" },
              { label: "Rule-first", value: "61%", delta: "$0 LLM" },
              { label: "Avg. triage", value: "47s", delta: "bounded" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/8 bg-white/[0.03] px-2.5 py-2.5 text-center"
              >
                <p className="text-[9px] uppercase tracking-wide text-slate-500">{stat.label}</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums text-white">{stat.value}</p>
                <p className="text-[9px] text-[#F26522]">{stat.delta}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                <Activity className="h-3.5 w-3.5 text-slate-500" />
                Agent investigation queue
              </span>
              <span className="text-[10px] text-slate-500">LangGraph</span>
            </div>
            <ul className="space-y-2">
              {liveEvents.map((event) => (
                <li
                  key={event.id}
                  className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-2"
                >
                  <code className="shrink-0 font-mono text-[10px] text-slate-500">{event.id}</code>
                  <span className="min-w-0 flex-1 truncate text-[11px] text-slate-400">{event.label}</span>
                  <StatusPill value={event.status} />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[61%] animate-pulse-soft rounded-full bg-gradient-to-r from-[#F26522] to-[#ff8c42]" />
          </div>
          <p className="text-center font-mono text-[9px] text-slate-600">
            supervisor → rules → enrich → triage → report
          </p>
        </div>
      </div>
    </div>
  );
}
