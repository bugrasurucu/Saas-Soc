import { NextResponse } from "next/server";
import { priceIdForPlan } from "@/lib/plans";
import { requireStripe } from "@/lib/stripe";
import { getTenantContext } from "@/lib/auth/tenant";

export async function POST(req: Request) {
  try {
    const ctx = await getTenantContext();
    const stripe = requireStripe();
    const { planId, tenantId = ctx.tenantId } = await req.json();
    const priceId = priceIdForPlan(planId);
    if (!priceId) {
      return NextResponse.json(
        { error: "Plan not configured. Set STRIPE_*_PRICE_ID in environment." },
        { status: 400 },
      );
    }

    const origin = req.headers.get("origin") || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/dashboard/billing?success=1`,
      cancel_url: `${origin}/dashboard/billing?canceled=1`,
      metadata: { tenant_id: tenantId, plan_id: planId },
      subscription_data: {
        metadata: { tenant_id: tenantId, plan_id: planId },
      },
      allow_promotion_codes: true,
    });

    return NextResponse.json({ url: session.url });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
