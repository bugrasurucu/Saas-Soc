import { NextResponse } from "next/server";
import Stripe from "stripe";
import { requireStripe } from "@/lib/stripe";

const agentBase = process.env.AGENT_API_URL || "http://localhost:8000";
const billingSecret = process.env.BILLING_WEBHOOK_SECRET || "";

async function syncToAgent(payload: Record<string, unknown>) {
  const res = await fetch(`${agentBase}/api/v1/billing/sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(billingSecret ? { "X-Billing-Secret": billingSecret } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Agent billing sync failed: ${res.status} ${text}`);
  }
  return res.json();
}

function tenantIdFromMetadata(meta: Stripe.Metadata | null | undefined): string | null {
  return meta?.tenant_id ?? null;
}

export async function POST(req: Request) {
  const stripe = requireStripe();
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret || !sig) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Invalid signature";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const tenantId = tenantIdFromMetadata(session.metadata);
        if (!tenantId) break;
        await syncToAgent({
          event_id: event.id,
          event_type: event.type,
          tenant_id: tenantId,
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: session.subscription as string,
          stripe_price_id: null,
          subscription_status: "active",
        });
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const tenantId = tenantIdFromMetadata(sub.metadata);
        if (!tenantId) break;
        const priceId = sub.items.data[0]?.price?.id;
        await syncToAgent({
          event_id: event.id,
          event_type: event.type,
          tenant_id: tenantId,
          stripe_customer_id: sub.customer as string,
          stripe_subscription_id: sub.id,
          stripe_price_id: priceId,
          subscription_status: sub.status,
          current_period_end: sub.current_period_end,
        });
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const tenantId = tenantIdFromMetadata(sub.metadata);
        if (!tenantId) break;
        await syncToAgent({
          event_id: event.id,
          event_type: event.type,
          tenant_id: tenantId,
          subscription_status: "canceled",
        });
        break;
      }
      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const sub = invoice.subscription;
        if (!sub || typeof sub !== "string") break;
        const subscription = await stripe.subscriptions.retrieve(sub);
        const tenantId = tenantIdFromMetadata(subscription.metadata);
        if (!tenantId) break;
        await syncToAgent({
          event_id: event.id,
          event_type: event.type,
          tenant_id: tenantId,
          current_period_end: subscription.current_period_end,
        });
        break;
      }
      default:
        break;
    }
  } catch (e) {
    console.error("Stripe webhook handler error:", e);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
