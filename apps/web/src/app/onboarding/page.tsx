import { redirect } from "next/navigation";
import { getTenantContext } from "@/lib/auth/tenant";
import { OnboardingWizard } from "./OnboardingWizard";

export default async function OnboardingPage() {
  const ctx = await getTenantContext();

  if (!ctx.clerkEnabled) {
    redirect("/dashboard");
  }

  if (ctx.onboardingCompleted) {
    redirect("/dashboard");
  }

  return <OnboardingWizard tenant={ctx} />;
}
