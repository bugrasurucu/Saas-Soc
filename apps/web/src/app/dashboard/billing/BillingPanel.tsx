"use client";

import { useState } from "react";
import { CreditCard, ExternalLink, Loader2 } from "lucide-react";
import { PLANS, stripeConfigured, isHighlightedPlan } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface BillingInfo {
  tenant_id: string;
  subscription_status: string;
  investigation_quota_monthly: number;
  investigations_used_period: number;
  investigations_remaining: number;
  stripe_customer_id: string | null;
  billing_enforcement: boolean;
}

export function BillingPanel({ billing }: { billing: BillingInfo }) {
  const [loading, setLoading] = useState<string | null>(null);
  const usedPct = Math.min(
    100,
    Math.round((billing.investigations_used_period / billing.investigation_quota_monthly) * 100),
  );

  async function checkout(planId: string) {
    setLoading(planId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, tenantId: billing.tenant_id }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || "Checkout failed");
    } finally {
      setLoading(null);
    }
  }

  async function openPortal() {
    setLoading("portal");
    try {
      const res = await fetch("/api/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId: billing.tenant_id }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || "Portal unavailable");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-base">Investigation quota</CardTitle>
          <CardDescription>
            Autonomous triage capacity for this billing period · status:{" "}
            <span className="font-medium text-foreground">{billing.subscription_status}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end justify-between text-sm">
            <span>
              <span className="text-2xl font-semibold tabular-nums">
                {billing.investigations_used_period.toLocaleString()}
              </span>
              <span className="text-muted-foreground">
                {" "}
                / {billing.investigation_quota_monthly.toLocaleString()} used
              </span>
            </span>
            <span className="text-muted-foreground">
              {billing.investigations_remaining.toLocaleString()} remaining
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                usedPct >= 90 ? "bg-destructive" : usedPct >= 70 ? "bg-amber-500" : "bg-[#F26522]",
              )}
              style={{ width: `${usedPct}%` }}
            />
          </div>
          {billing.billing_enforcement && usedPct >= 100 && (
            <p className="text-sm text-destructive">
              Quota exceeded — new investigations are blocked until upgrade or period reset.
            </p>
          )}
          {billing.stripe_customer_id && stripeConfigured && (
            <Button variant="outline" size="sm" onClick={openPortal} disabled={loading === "portal"}>
              {loading === "portal" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ExternalLink className="mr-2 h-4 w-4" />
              )}
              Manage subscription
            </Button>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-4 text-sm font-medium">Plans</h2>
        {!stripeConfigured && (
          <p className="mb-4 rounded-lg border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
            Stripe is not configured. Set <code className="text-xs">STRIPE_SECRET_KEY</code> and price
            IDs to enable checkout. Demo tenant runs with a 10,000 investigation quota.
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={cn(
                "border-border/60",
                isHighlightedPlan(plan) && "border-[#F26522]/40 ring-1 ring-[#F26522]/20",
              )}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-2xl font-semibold">{plan.priceLabel}</p>
                <p className="text-xs text-muted-foreground">
                  {plan.quota.toLocaleString()} investigations / month
                </p>
                <Button
                  className="w-full"
                  variant={isHighlightedPlan(plan) ? "default" : "outline"}
                  disabled={!stripeConfigured || loading === plan.id}
                  onClick={() => checkout(plan.id)}
                >
                  {loading === plan.id ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="mr-2 h-4 w-4" />
                  )}
                  Subscribe
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
