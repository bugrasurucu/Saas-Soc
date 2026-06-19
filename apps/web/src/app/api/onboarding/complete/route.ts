import { NextResponse } from "next/server";
import { getTenantContext } from "@/lib/auth/tenant";

export async function POST(req: Request) {
  try {
    const ctx = await getTenantContext();
    const body = await req.json();
    const base = process.env.AGENT_API_URL || "http://localhost:8000";
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.AGENT_API_KEY) {
      headers["X-Api-Key"] = process.env.AGENT_API_KEY;
    }

    const res = await fetch(`${base}/api/v1/tenants/${ctx.tenantId}/onboarding`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: data.detail || "Onboarding failed" }, { status: res.status });
    }
    return NextResponse.json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Onboarding failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
