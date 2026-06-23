import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { isClerkEnabled } from "@/lib/clerk-config";
import { getTenantContext } from "@/lib/auth/tenant";
import { OnboardingWizard } from "./OnboardingWizard";

export default async function OnboardingPage() {
  if (isClerkEnabled()) {
    const { userId } = await auth();
    if (!userId) {
      redirect("/sign-in");
    }
  }

  const ctx = await getTenantContext();

  if (!ctx.clerkEnabled) {
    redirect("/dashboard");
  }

  if (ctx.onboardingCompleted) {
    redirect("/dashboard");
  }

  return <OnboardingWizard tenant={ctx} />;
}
