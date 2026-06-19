"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FeatureCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
  accent?: "orange" | "slate" | "emerald" | "violet";
};

const accentStyles = {
  orange: "bg-[#F26522]/10 text-[#F26522] group-hover:bg-[#F26522]/15",
  slate: "bg-gray-100 text-gray-900 group-hover:bg-gray-200/80",
  emerald: "bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-500/15",
  violet: "bg-violet-500/10 text-violet-600 group-hover:bg-violet-500/15",
};

export function FeatureCard({
  icon: Icon,
  title,
  description,
  className,
  accent = "orange",
}: FeatureCardProps) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] sm:p-7",
        className,
      )}
    >
      <div
        className={cn(
          "mb-5 flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-300",
          accentStyles[accent],
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-500">{description}</p>
      <div className="mt-5 h-px w-full bg-gradient-to-r from-gray-200 via-gray-100 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </article>
  );
}

type PipelineStepProps = {
  n: string;
  title: string;
  body: string;
  isLast?: boolean;
};

export function PipelineStepCard({ n, title, body, isLast }: PipelineStepProps) {
  return (
    <div className="relative flex flex-col">
      <div className="group flex flex-1 flex-col rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F26522]/30 hover:shadow-md">
        <div className="mb-4 flex items-center justify-between">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 font-mono text-[11px] font-semibold text-white">
            {n}
          </span>
          <span className="h-2 w-2 rounded-full bg-[#F26522]/40 transition-colors duration-300 group-hover:bg-[#F26522]" />
        </div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-gray-500">{body}</p>
      </div>
      {!isLast && (
        <div
          aria-hidden
          className="absolute -right-3 top-1/2 hidden h-px w-6 -translate-y-1/2 bg-gradient-to-r from-gray-300 to-transparent lg:block"
        />
      )}
    </div>
  );
}

type MetricCardProps = {
  label: string;
  value: string;
};

export function MetricCard({ label, value }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-4 transition-colors duration-300 hover:border-[#F26522]/20 hover:bg-white">
      <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-1.5 text-base font-semibold text-gray-900">{value}</p>
    </div>
  );
}
