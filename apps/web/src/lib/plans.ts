export const DEMO_TENANT_ID = "00000000-0000-0000-0000-000000000001";

export const PLANS = [
  {
    id: "starter",
    name: "Starter",
    quota: 500,
    priceLabel: "$299/mo",
    description: "Up to 500 autonomous investigations per month",
    priceEnvKey: "STRIPE_STARTER_PRICE_ID",
  },
  {
    id: "pro",
    name: "Pro",
    quota: 5000,
    priceLabel: "$999/mo",
    description: "Up to 5,000 investigations — for growing MSSPs",
    priceEnvKey: "STRIPE_PRO_PRICE_ID",
    highlighted: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    quota: 50000,
    priceLabel: "Custom",
    description: "High-volume MSSP fleets with priority support",
    priceEnvKey: "STRIPE_ENTERPRISE_PRICE_ID",
  },
] as const;

export type Plan = (typeof PLANS)[number];

export function isHighlightedPlan(plan: Plan): boolean {
  return "highlighted" in plan && plan.highlighted === true;
}

export function priceIdForPlan(planId: string): string | null {
  const map: Record<string, string | undefined> = {
    starter: process.env.STRIPE_STARTER_PRICE_ID,
    pro: process.env.STRIPE_PRO_PRICE_ID,
    enterprise: process.env.STRIPE_ENTERPRISE_PRICE_ID,
  };
  return map[planId] ?? null;
}

export const stripeConfigured = Boolean(
  process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
);
