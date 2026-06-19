"use client";

import Link from "next/link";
import {
  ArrowRight,
  Eye,
  FileSearch,
  GitBranch,
  Layers,
  Lock,
  Workflow,
} from "lucide-react";
import { AutonomyLadder } from "@/components/landing/AutonomyLadder";
import { HeroSection } from "@/components/landing/HeroSection";
import {
  FeatureCard,
  MetricCard,
  PipelineStepCard,
} from "@/components/landing/LandingCards";
import { PlatformOverview } from "@/components/landing/PlatformOverview";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { TechStackStrip } from "@/components/landing/TechStackStrip";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: GitBranch,
    title: "Bounded reasoning",
    description:
      "Deterministic YAML rules run before any LLM call. Known scanners, info-level alerts, and allowlisted IPs close instantly — with the rule ID and reason logged to ClickHouse.",
    accent: "orange" as const,
    className: "lg:col-span-2",
  },
  {
    icon: FileSearch,
    title: "White-box audit trail",
    description:
      "Every supervisor, enrichment, and triage step is recorded: agent ID, tool called, prompt hash, input/output summary. Prove to auditors why a verdict was reached.",
    accent: "violet" as const,
  },
  {
    icon: Workflow,
    title: "Headless ticketing",
    description:
      "Markdown investigation reports sync to TheHive cases and Jira issues. Your analysts stay in their existing workflow — the dashboard is for MSSP operators only.",
    accent: "emerald" as const,
  },
  {
    icon: Lock,
    title: "PII surrogate layer",
    description:
      "Usernames, emails, and hostnames are tokenized on-premise before any cloud LLM call. Mapping stays local; only surrogate values cross the boundary.",
    accent: "slate" as const,
  },
  {
    icon: Eye,
    title: "MCP read-only gateway",
    description:
      "Threat intel, ClickHouse pivots, and Wazuh lookups go through a rate-limited proxy. No write tools in MVP — agents enrich, they don't mutate production.",
    accent: "orange" as const,
  },
  {
    icon: Layers,
    title: "Multi-tenant MSSP",
    description:
      "Per-tenant isolation for credentials, ClickHouse partitions, and integration configs. One control plane to manage dozens of customer environments.",
    accent: "slate" as const,
    className: "lg:col-span-2",
  },
];

const steps = [
  {
    n: "01",
    title: "Ingest & normalize",
    body: "Wazuh or EDR alerts hit Vector. VRL transforms heterogeneous JSON into OCSF Security Finding (class 2004) and writes to ClickHouse with tenant_id.",
  },
  {
    n: "02",
    title: "Queue & classify",
    body: "FastAPI creates an investigation job. The supervisor agent classifies severity, rule ID, and MITRE mapping before any enrichment spend.",
  },
  {
    n: "03",
    title: "Enrich via MCP",
    body: "If YAML rules don't match, enrichment agents call AbuseIPDB, VirusTotal, and ClickHouse pivots through the MCP gateway — all audited.",
  },
  {
    n: "04",
    title: "Decide & publish",
    body: "Triage assigns false_positive, true_positive, or needs_review. Report agent publishes structured Markdown to TheHive/Jira with evidence chain.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <HeroSection />
      <ProblemSection />
      <div id="platform">
        <PlatformOverview />
      </div>
      <TechStackStrip />
      <AutonomyLadder />

      <main>
        <section id="features" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 md:py-28 lg:px-12">
          <div className="mb-12 flex flex-col gap-4 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-900 text-[12px] font-semibold text-white">
                  2
                </div>
                <span className="rounded-full border border-gray-200 px-3 py-1 text-[13px] font-medium">
                  Platform capabilities
                </span>
              </div>
              <h2
                className="font-medium leading-[1.12] tracking-[-0.02em] text-gray-900"
                style={{ fontSize: "clamp(1.5rem, 4vw, 2.75rem)" }}
              >
                Everything an MSSP needs to trust autonomous triage
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-gray-500 sm:text-right">
              Not a replacement SIEM. An investigation layer that makes your existing stack
              scale.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {features.map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                accent={feature.accent}
                className={feature.className}
              />
            ))}
          </div>
        </section>

        <section id="how-it-works" className="border-y border-gray-200 bg-[#FAFAFA] py-20 md:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-4 flex items-center justify-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-900 text-[12px] font-semibold text-white">
                  3
                </div>
                <span className="rounded-full border border-gray-300 bg-white px-3 py-1 text-[13px] font-medium">
                  End-to-end pipeline
                </span>
              </div>
              <h2
                className="font-medium tracking-[-0.02em] text-gray-900"
                style={{ fontSize: "clamp(1.5rem, 4vw, 2.75rem)" }}
              >
                From raw alert to ticketed verdict
              </h2>
              <p className="mt-3 text-gray-500">
                Four stages. Optional LLM only when rules can&apos;t decide. Every stage logged.
              </p>
            </div>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {steps.map((step, i) => (
                <PipelineStepCard
                  key={step.n}
                  n={step.n}
                  title={step.title}
                  body={step.body}
                  isLast={i === steps.length - 1}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="for-mssp" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 md:py-28 lg:px-12">
          <div className="overflow-hidden rounded-3xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-6 sm:p-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:p-12">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-900 text-[12px] font-semibold text-white">
                  4
                </div>
                <span className="rounded-full border border-gray-200 px-3 py-1 text-[13px] font-medium">
                  For MSSPs
                </span>
              </div>
              <h2
                className="font-medium leading-[1.12] tracking-[-0.02em] text-gray-900"
                style={{ fontSize: "clamp(1.5rem, 4vw, 2.5rem)" }}
              >
                Your analysts review exceptions — the platform handles the repetitive 70%
              </h2>
              <p className="leading-relaxed text-gray-500">
                MSSPs lose margin when every customer needs dedicated Tier-1 headcount. Saas-Soc
                automates reputation checks, rule-based closes, and structured report writing —
                while escalating ambiguous cases with full context for human review.
              </p>
              <ul className="space-y-2.5 text-sm text-gray-600">
                {[
                  "ROI dashboard: analyst hours saved, FP rate, investigation throughput",
                  "Per-tenant credential vault and ClickHouse isolation",
                  "Exportable audit trail for SOC 2 and customer QBRs",
                  "Stripe-ready investigation quotas (Phase 3)",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F26522]/10 text-[10px] text-[#F26522]">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm lg:mt-0">
              <p className="mb-4 text-sm font-semibold text-gray-900">Demo environment outcomes</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Analyst time saved", value: "~15 min / alert" },
                  { label: "Rule-first path", value: "$0 LLM cost" },
                  { label: "Verdict taxonomy", value: "FP · TP · Review" },
                  { label: "Output channels", value: "TheHive + Jira" },
                ].map((item) => (
                  <MetricCard key={item.label} label={item.label} value={item.value} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-gray-200">
          <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12">
            <div className="relative overflow-hidden rounded-3xl bg-[#0B1120] px-6 py-12 text-center md:px-12 md:py-16">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background:
                    "radial-gradient(ellipse at 30% 0%, rgba(242,101,34,0.4) 0%, transparent 50%), radial-gradient(ellipse at 70% 100%, rgba(34,211,238,0.08) 0%, transparent 40%)",
                }}
              />
              <div className="relative">
                <h2 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  Ready to run your first autonomous investigation?
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-slate-400">
                  Start the stack with Docker, ingest a sample Wazuh alert, and watch the LangGraph
                  pipeline complete — verdict, audit trail, and all.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button
                    asChild
                    size="lg"
                    className="h-11 bg-[#F26522] px-8 text-white hover:bg-[#e05a1a]"
                  >
                    <Link href="/dashboard">
                      Launch control plane
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="ghost"
                    size="lg"
                    className="h-11 text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    <Link href="/dashboard/investigations">View investigations</Link>
                  </Button>
                </div>
                <p className="mt-6 font-mono text-[11px] text-slate-600">
                  docker compose -f infra/docker-compose.yml up -d && ./scripts/ingest-sample-alert.sh
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 py-8">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 text-center text-xs text-gray-400 sm:px-8 md:flex-row md:text-left lg:px-12">
          <p>© {new Date().getFullYear()} Saas-Soc — Level 5 autonomous SOC for MSSPs</p>
          <div className="flex gap-4">
            <Link href="/dashboard" className="hover:text-gray-900">
              Dashboard
            </Link>
            <Link href="/dashboard/audit" className="hover:text-gray-900">
              Audit
            </Link>
            <Link href="/dashboard/rules" className="hover:text-gray-900">
              Rules
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
