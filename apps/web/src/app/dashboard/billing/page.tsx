import { api } from "@/lib/api";
import { getTenantContext } from "@/lib/auth/tenant";
import { PageHeader } from "@/components/layout/PageHeader";
import { BillingPanel } from "./BillingPanel";

export const revalidate = 0;

export default async function BillingPage() {
  const ctx = await getTenantContext();
  let billing;
  try {
    billing = await api.billing(ctx.tenantId);
  } catch {
    billing = {
      tenant_id: "00000000-0000-0000-0000-000000000001",
      subscription_status: "free",
      investigation_quota_monthly: 100,
      investigations_used_period: 0,
      investigations_remaining: 100,
      stripe_customer_id: null,
      billing_enforcement: false,
    };
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Billing"
        description="Investigation quota and subscription management for your MSSP tenant."
      />
      <BillingPanel billing={billing} />
    </div>
  );
}
