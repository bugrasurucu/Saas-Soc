"use client";

import { soc } from "@/components/landing/SocTheme";

const levels = [
  {
    level: 1,
    title: "Manual",
    desc: "Analysts investigate every alert by hand.",
    active: false,
  },
  {
    level: 2,
    title: "Assisted",
    desc: "Playbooks suggest actions; humans decide.",
    active: false,
  },
  {
    level: 3,
    title: "Partial automation",
    desc: "SOAR closes known patterns; exceptions pile up.",
    active: false,
  },
  {
    level: 4,
    title: "Conditional autonomy",
    desc: "LLM triage with limited audit — trust gap remains.",
    active: false,
  },
  {
    level: 5,
    title: "Full autonomy",
    desc: "Bounded rules + agent swarm + white-box audit + headless output.",
    active: true,
  },
];

export function AutonomyLadder() {
  return (
    <section id="autonomy" className="relative overflow-hidden py-20 md:py-28" style={{ background: soc.navy }}>
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: `linear-gradient(${soc.grid} 1px, transparent 1px), linear-gradient(90deg, ${soc.grid} 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12px] font-medium text-slate-300">
              SOC maturity model
            </span>
            <h2
              className="mt-5 font-medium leading-[1.12] tracking-[-0.02em] text-white"
              style={{ fontSize: "clamp(1.5rem, 4vw, 2.5rem)" }}
            >
              Built for Level 5 autonomy — with proof at every step
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              Saas-Soc doesn&apos;t replace your analysts with opaque LLM verdicts. Deterministic YAML
              rules resolve the obvious 60–70% instantly. Ambiguous cases get MCP enrichment, PII-safe
              reasoning, and a full evidence chain stored in ClickHouse — visible in your control plane.
            </p>
          </div>

          <div className="space-y-2">
            {levels.map((item) => (
              <div
                key={item.level}
                className={`flex items-start gap-4 rounded-xl border px-4 py-3.5 transition-all ${
                  item.active
                    ? "border-[#F26522]/50 bg-[#F26522]/10 shadow-[0_0_24px_rgba(242,101,34,0.12)]"
                    : "border-white/8 bg-white/[0.02] opacity-60"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                    item.active ? "bg-[#F26522] text-white" : "bg-white/10 text-slate-400"
                  }`}
                >
                  L{item.level}
                </span>
                <div>
                  <p className={`text-sm font-semibold ${item.active ? "text-white" : "text-slate-300"}`}>
                    {item.title}
                    {item.active && (
                      <span className="ml-2 rounded bg-[#F26522]/20 px-1.5 py-0.5 text-[10px] font-medium text-[#F26522]">
                        Saas-Soc target
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
