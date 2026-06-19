"use client";

import { ArchitectureDiagram } from "@/components/landing/ArchitectureDiagram";
import { TextRollButton } from "@/components/landing/TextRollButton";
import { soc } from "@/components/landing/SocTheme";

const pillars = [
  {
    title: "Vendor-neutral ingest",
    body: "Vector normalizes Wazuh, EDR, and firewall logs into OCSF before they hit ClickHouse. One schema for every customer SIEM.",
  },
  {
    title: "Bounded reasoning first",
    body: "YAML decision trees close scanners, info-level noise, and allowlisted sources — zero LLM cost, instant verdict.",
  },
  {
    title: "Agent swarm on demand",
    body: "LangGraph coordinates supervisor, enrichment, and triage nodes. MCP tools pull threat intel without exposing credentials to the LLM.",
  },
  {
    title: "Headless by design",
    body: "Investigation reports land in TheHive and Jira. The Next.js dashboard is for MSSP operators — ROI, tenants, rules, audit — not analyst triage.",
  },
];

export function PlatformOverview() {
  return (
    <section className="relative overflow-hidden py-20 md:py-28" style={{ background: soc.navyLight }}>
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F26522] text-[12px] font-semibold text-white">
            1
          </div>
          <span className="rounded-full border border-white/15 px-3 py-1 text-[13px] font-medium text-slate-300">
            Platform overview
          </span>
        </div>

        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <h2
              className="font-medium leading-[1.12] tracking-[-0.02em] text-white"
              style={{ fontSize: "clamp(1.5rem, 4vw, 2.75rem)" }}
            >
              An autonomous investigation engine — not another SIEM console
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-400">
              Saas-Soc sits between your telemetry and your ticketing. Alerts flow in, agents
              investigate with bounded logic and MCP enrichment, and structured verdicts flow out —
              with every reasoning step recorded for compliance and customer trust.
            </p>
            <div className="mt-8 space-y-4">
              {pillars.map((p) => (
                <div key={p.title} className="border-l-2 border-[#F26522]/60 pl-4">
                  <p className="text-sm font-semibold text-white">{p.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">{p.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <TextRollButton label="See the pipeline" href="#how-it-works" variant="orange" />
            </div>
          </div>

          <ArchitectureDiagram />
        </div>
      </div>
    </section>
  );
}
