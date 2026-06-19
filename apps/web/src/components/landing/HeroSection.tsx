"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { HeroBackground } from "@/components/landing/HeroBackground";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { TextRollButton } from "@/components/landing/TextRollButton";

const navLinks = [
  { href: "#platform", label: "Platform" },
  { href: "#autonomy", label: "Autonomy" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "Pipeline" },
  { href: "#for-mssp", label: "For MSSPs" },
];

export function HeroSection() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <section className="relative flex min-h-screen flex-col overflow-hidden text-white">
      <HeroBackground />

      {/* Navigation */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] p-2 sm:p-3">
        <nav className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 p-[5px] shadow-lg backdrop-blur-md">
          <div className="flex items-center gap-4 pl-1 sm:gap-6 sm:pl-2">
            <Link href="/" className="flex items-center">
              <Logo markSize={36} variant="light" className="pl-0.5" />
            </Link>
            <div className="hidden items-center gap-5 lg:flex">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[13px] text-slate-300 transition-colors hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="hidden items-center gap-4 pr-1 md:flex">
            <span className="hidden text-[13px] text-slate-400 xl:block">
              Level 5 autonomous SOC for MSSPs
            </span>
            <TextRollButton label="Open control plane" href="/dashboard" variant="orange" />
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="mr-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>
      </div>

      {/* Mobile menu */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${menuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!menuOpen}
      >
        <div
          className={`absolute inset-0 bg-black/70 transition-opacity duration-500 ${menuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={closeMenu}
        />
        <div
          className={`absolute bottom-0 left-0 right-0 mx-3 mb-3 rounded-2xl bg-[#131B2E] p-6 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${menuOpen ? "translate-y-0" : "translate-y-full"}`}
        >
          <nav className="mb-8 flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="text-[24px] font-medium text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <Link
            href="/dashboard"
            onClick={closeMenu}
            className="group inline-flex w-full items-center justify-between rounded-full bg-[#F26522] px-5 py-3 text-white"
          >
            <span className="text-[14px] font-medium">Launch dashboard</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
              <ArrowRight size={14} className="text-[#F26522]" />
            </span>
          </Link>
        </div>
      </div>

      {/* Hero body */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pb-14 pt-8 sm:px-8 sm:pb-16 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-12 lg:pb-20 lg:pt-4">
        <div className="space-y-6 sm:space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12px] font-medium text-slate-300 backdrop-blur-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F26522] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#F26522]" />
            </span>
            Agentic AI · OCSF-native · White-box audit
          </div>

          <div>
            <p className="mb-3 text-[13px] font-medium uppercase tracking-widest text-[#F26522] sm:text-[14px]">
              Saas-Soc
            </p>
            <h1 className="text-[clamp(1.75rem,7vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-white lg:text-[clamp(2.25rem,4vw,3.75rem)]">
              Scale alert triage without
              <br className="hidden sm:block" />
              scaling analyst headcount
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-400">
              An autonomous investigation platform for MSSPs. Ingest alerts from Wazuh and EDR,
              normalize to OCSF, run bounded rules and LangGraph agents, and publish verdicts to
              TheHive and Jira — with a full audit trail your customers can trust.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <TextRollButton label="Run first investigation" href="/dashboard" variant="orange" />
            <a
              href="#platform"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              How it works
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
            {[
              { value: "70%", label: "rule-first closes" },
              { value: "<60s", label: "avg. investigation" },
              { value: "100%", label: "audit coverage" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-xl font-semibold tabular-nums text-white sm:text-2xl">{stat.value}</p>
                <p className="text-[11px] text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 lg:mt-0">
          <HeroPreview />
        </div>
      </div>

      {/* Marquee */}
      <div className="relative z-10 border-t border-white/10 bg-black/20 py-3 backdrop-blur-sm">
        <div className="flex overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap">
            {[...Array(2)].map((_, dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {[
                  "OCSF normalized",
                  "Bounded YAML rules",
                  "LangGraph agents",
                  "MCP threat intel",
                  "PII surrogate layer",
                  "ClickHouse audit store",
                  "Multi-tenant MSSP",
                  "Headless TheHive + Jira",
                ].map((item) => (
                  <span
                    key={`${dup}-${item}`}
                    className="mx-6 text-[11px] font-medium uppercase tracking-wider text-slate-500"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
