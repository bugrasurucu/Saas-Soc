import { NextResponse } from "next/server";
import { requireStripe } from "@/lib/stripe";
import { getTenantContext } from "@/lib/auth/tenant";

const agentBase = process.env.AGENT_API_URL || "http://localhost:8000";

async function fetchBilling(tenantId: string) {
  const headers: Record<string, string> = {};
  if (process.env.AGENT_API_KEY) headers["X-Api-Key"] = process.env.AGENT_API_KEY;
  const res = await fetch(`${agentBase}/api/v1/billing?tenant_id=${tenantId}`, {
    cache: "no-store",
    headers,
  });
  if (!res.ok) return null;
  return res.json();
}

export async function POST(req: Request) {
  try {
    const ctx = await getTenantContext();
    const stripe = requireStripe();
    const { tenantId = ctx.tenantId } = await req.json();
    const billing = await fetchBilling(tenantId);
    const customerId = billing?.stripe_customer_id;

    if (!customerId) {
      return NextResponse.json(
        { error: "No Stripe customer yet. Complete checkout first." },
        { status: 400 },
      );
    }

    const origin = req.headers.get("origin") || "http://localhost:3000";
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/dashboard/billing`,
    });

    return NextResponse.json({ url: session.url });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Portal failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
