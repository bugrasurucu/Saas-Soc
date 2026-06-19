import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getTenantContext } from "@/lib/auth/tenant";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getTenantContext();

  if (ctx.clerkEnabled && !ctx.onboardingCompleted) {
    redirect("/onboarding");
  }

  return <AppShell tenant={ctx}>{children}</AppShell>;
}
