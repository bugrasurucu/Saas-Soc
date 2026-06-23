/** Server-side capability flags (no secret values). */

import { isClerkEnabled } from "@/lib/clerk-config";

export interface WebCapabilities {
  clerk: boolean;
  stripe: boolean;
}

export function getWebCapabilities(): WebCapabilities {
  return {
    clerk: isClerkEnabled(),
    stripe: Boolean(
      process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    ),
  };
}
