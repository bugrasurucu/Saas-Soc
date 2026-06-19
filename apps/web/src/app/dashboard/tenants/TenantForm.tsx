"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function TenantForm() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createTenant(name, slug);
      setName("");
      setSlug("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border/60 bg-card shadow-sm">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm font-medium">Add tenant</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-8 text-xs"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Slug</label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              pattern="[a-z0-9-]+"
              className="h-8 text-xs font-mono"
              required
            />
          </div>
          <Button type="submit" disabled={loading} size="sm" className="h-8 text-xs w-full">
            {loading ? "Creating…" : "Create tenant"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
