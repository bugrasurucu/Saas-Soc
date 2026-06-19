import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: "Saas-Soc — Autonomous SOC investigations for MSSPs",
  description:
    "Ingest SIEM alerts, run bounded AI triage with full audit trails, and publish verdicts to TheHive and Jira. Multi-tenant control plane for security service providers.",
  openGraph: {
    title: "Saas-Soc — Autonomous SOC for MSSPs",
    description: "Triage alerts at scale. Ship verdicts headlessly. Stay in control.",
  },
};

export default function Home() {
  return <LandingPage />;
}
