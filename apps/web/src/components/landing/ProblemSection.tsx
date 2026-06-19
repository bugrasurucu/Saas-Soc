"use client";

import { AlertTriangle, Clock, TrendingDown, Users } from "lucide-react";

const pains = [
  {
    icon: AlertTriangle,
    stat: "4,000+",
    label: "alerts / day",
    body: "Tier-1 analysts drown in noise. Most alerts never get meaningful context before SLA breach.",
  },
  {
    icon: Users,
    stat: "73%",
    label: "analyst shortage",
    body: "MSSPs can't hire fast enough. Margin erodes when every customer needs dedicated triage headcount.",
  },
  {
    icon: Clock,
    stat: "18 min",
    label: "avg. manual triage",
    body: "Reputation lookups, log pivots, and ticket writes repeat for every alert — same playbook, every time.",
  },
  {
    icon: TrendingDown,
    stat: "0%",
    label: "audit on auto-close",
    body: "Black-box SOAR playbooks can't explain why an alert was closed. Customers and auditors demand proof.",
  },
];

export function ProblemSection() {
  return (
    <section className="border-y border-gray-200 bg-gray-50 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <span className="rounded-full border border-gray-300 bg-white px-3 py-1 text-[12px] font-medium text-gray-600">
            The MSSP triage crisis
          </span>
          <h2
            className="mt-5 font-medium tracking-[-0.02em] text-gray-900"
            style={{ fontSize: "clamp(1.5rem, 4vw, 2.75rem)" }}
          >
            Rule-based SOAR isn&apos;t enough.
            <br />
            Black-box AI isn&apos;t trusted.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-500">
            MSSPs need <strong className="font-medium text-gray-700">Level 5 autonomy</strong> — agents
            that investigate like analysts, explain every step, and publish to your existing ticketing
            stack. Not another dashboard analysts must learn.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pains.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <item.icon className="mb-4 h-5 w-5 text-[#F26522]" />
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-gray-900">
                {item.stat}
              </p>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                {item.label}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-gray-500">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
