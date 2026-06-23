import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { LandingPage } from "@/components/landing/LandingPage";
import { isClerkEnabled } from "@/lib/clerk-config";

export const metadata: Metadata = {
  title: "Saas-Soc — Autonomous SOC investigations for MSSPs",
  description:
    "Ingest SIEM alerts, run bounded AI triage with full audit trails, and publish verdicts to TheHive and Jira. Multi-tenant control plane for security service providers.",
  openGraph: {
    title: "Saas-Soc — Autonomous SOC for MSSPs",
    description: "Triage alerts at scale. Ship verdicts headlessly. Stay in control.",
  },
};

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!isClerkEnabled()) {
    redirect("/dashboard");
  }

  const { userId } = await auth();
  if (userId) {
    redirect("/dashboard");
  }

  return <LandingPage />;
}
