import { api, Tenant } from "@/lib/api";
import { getTenantContext } from "@/lib/auth/tenant";
import { TenantForm } from "./TenantForm";
import { IntegrationsForm } from "./IntegrationsForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function TenantsPage() {
  const ctx = await getTenantContext();
  let tenants: Tenant[] = [];
  try {
    tenants = await api.tenants();
  } catch {
    tenants = [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenants"
        description="MSSP customers, isolation boundaries, and integration credentials."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          {tenants.length === 0 ? (
            <Card className="border-border/60 bg-card/80 shadow-sm">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                No tenants yet. Create one to get started.
              </CardContent>
            </Card>
          ) : (
            tenants.map((t) => (
              <Card key={t.id} className="border-border/60 bg-card shadow-sm">
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.slug}</p>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {t.id.slice(0, 8)}…
                  </Badge>
                </CardContent>
              </Card>
            ))
          )}
        </div>
        <div className="space-y-4 lg:col-span-2">
          <TenantForm />
          <IntegrationsForm tenantId={ctx.tenantId} />
        </div>
      </div>
    </div>
  );
}
