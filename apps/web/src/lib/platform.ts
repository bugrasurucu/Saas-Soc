/** Server-side capability flags (no secret values). */

export interface WebCapabilities {
  clerk: boolean;
  stripe: boolean;
}

export function getWebCapabilities(): WebCapabilities {
  return {
    clerk: Boolean(
      process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    ),
    stripe: Boolean(
      process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    ),
  };
}
