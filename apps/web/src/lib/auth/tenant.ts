import { eq } from "drizzle-orm";
import { auth, currentUser } from "@clerk/nextjs/server";
import { DEMO_TENANT_ID } from "@/lib/plans";
import { getDb } from "@/db";
import { tenants } from "@/db/schema";

export type TenantContext = {
  tenantId: string;
  tenantName: string;
  userEmail: string;
  userName: string;
  clerkEnabled: boolean;
  onboardingCompleted: boolean;
  siemType: string;
};

const DEMO_CONTEXT: TenantContext = {
  tenantId: DEMO_TENANT_ID,
  tenantName: "Demo MSSP",
  userEmail: "admin@demo.local",
  userName: "Demo Admin",
  clerkEnabled: false,
  onboardingCompleted: true,
  siemType: "wazuh",
};

function agentHeaders(): HeadersInit {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.AGENT_API_KEY) {
    headers["X-Api-Key"] = process.env.AGENT_API_KEY;
  }
  return headers;
}

async function provisionViaAgent(body: Record<string, string>): Promise<TenantContext> {
  const base = process.env.AGENT_API_URL || "http://localhost:8000";
  const res = await fetch(`${base}/api/v1/tenants/provision`, {
    method: "POST",
    headers: agentHeaders(),
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Tenant provision failed: ${res.status}`);
  }
  const data = await res.json();
  return {
    tenantId: data.tenant_id,
    tenantName: data.name,
    userEmail: body.email,
    userName: body.name,
    clerkEnabled: true,
    onboardingCompleted: Boolean(data.onboarding_completed),
    siemType: data.siem_type || "wazuh",
  };
}

export async function getTenantContext(): Promise<TenantContext> {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );
  if (!clerkEnabled) {
    return DEMO_CONTEXT;
  }

  const { userId, orgId } = await auth();
  if (!userId) {
    return { ...DEMO_CONTEXT, clerkEnabled: true };
  }

  const user = await currentUser();
  const clerkOrgId = orgId || userId;
  const email = user?.emailAddresses[0]?.emailAddress ?? "user@local";
  const name = user?.fullName || user?.firstName || "User";

  try {
    return await provisionViaAgent({
      clerk_org_id: clerkOrgId,
      clerk_user_id: userId,
      email,
      name,
    });
  } catch {
    const rows = await getDb()
      .select()
      .from(tenants)
      .where(eq(tenants.clerkOrgId, clerkOrgId))
      .limit(1);
    if (rows[0]) {
      return {
        tenantId: rows[0].id,
        tenantName: rows[0].name,
        userEmail: email,
        userName: name,
        clerkEnabled: true,
        onboardingCompleted: rows[0].onboardingCompleted ?? false,
        siemType: rows[0].siemType || "wazuh",
      };
    }
    return { ...DEMO_CONTEXT, clerkEnabled: true };
  }
}
