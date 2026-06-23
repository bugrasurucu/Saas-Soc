import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { AppShell } from "@/components/layout/AppShell";
import { isClerkEnabled } from "@/lib/clerk-config";
import { getTenantContext } from "@/lib/auth/tenant";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isClerkEnabled()) {
    const { userId } = await auth();
    if (!userId) {
      redirect("/sign-in");
    }
  }

  const ctx = await getTenantContext();

  if (ctx.clerkEnabled && !ctx.onboardingCompleted) {
    redirect("/onboarding");
  }

  return <AppShell tenant={ctx}>{children}</AppShell>;
}
