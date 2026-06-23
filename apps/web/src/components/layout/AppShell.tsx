"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  Building2,
  CreditCard,
  FileSearch,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { TenantContext } from "@/lib/auth/tenant";
import { ClerkUserMenu } from "./ClerkUserMenu";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/investigations", label: "Investigations", icon: Activity },
  { href: "/dashboard/tenants", label: "Tenants", icon: Building2 },
  { href: "/dashboard/audit", label: "Audit", icon: FileSearch },
  { href: "/dashboard/rules", label: "Rules", icon: SlidersHorizontal },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
] as const;

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/investigations": "Investigations",
  "/dashboard/tenants": "Tenants",
  "/dashboard/audit": "Audit explorer",
  "/dashboard/rules": "Bounded rules",
  "/dashboard/billing": "Billing",
};

export function AppShell({
  children,
  tenant,
}: {
  children: React.ReactNode;
  tenant?: TenantContext;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const pageTitle = useMemo(() => pageTitles[pathname] ?? "Dashboard", [pathname]);

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside
        className={cn(
          "flex shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-200",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex h-14 items-center border-b border-border px-4",
            collapsed ? "justify-center" : "gap-3",
          )}
          title="Saas-Soc"
        >
          {collapsed ? (
            <LogoMark size={32} />
          ) : (
            <Logo markSize={32} showTagline />
          )}
        </Link>

        <nav className="flex-1 space-y-0.5 p-3">
          {!collapsed && (
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Control plane
            </p>
          )}
          {nav.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="border-t border-border p-4">
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              Triage reports publish to TheHive & Jira.
            </p>
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4">
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8 shrink-0"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
          <Separator orientation="vertical" className="h-4" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{pageTitle}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {tenant?.tenantName ?? "Demo MSSP"} · {tenant?.userName ?? "admin"}
            </p>
          </div>
          <ClerkUserMenu enabled={tenant?.clerkEnabled} />
          <ThemeToggle />
        </header>

        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
