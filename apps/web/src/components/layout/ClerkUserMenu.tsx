"use client";

import { UserButton } from "@clerk/nextjs";

export function ClerkUserMenu({ enabled = false }: { enabled?: boolean }) {
  if (!enabled) {
    return null;
  }
  return <UserButton afterSignOutUrl="/sign-in" />;
}
