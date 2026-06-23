/** Clerk env helpers — see ADR-0007 / docs/runbooks/staging-secrets.md */

function readEnv(name: string): string {
  return process.env[name] ?? "";
}

/** Runtime env lookup — avoids Next.js build-time inlining of NEXT_PUBLIC_* literals. */
export function clerkPublishableKey(): string {
  return (
    readEnv("CLERK_PUBLISHABLE_KEY") ||
    readEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY") ||
    ""
  );
}

export function isClerkEnabled(): boolean {
  return Boolean(clerkPublishableKey() && readEnv("CLERK_SECRET_KEY"));
}
