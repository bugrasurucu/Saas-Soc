import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { clerkPublishableKey, isClerkEnabled } from "@/lib/clerk-config";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhooks(.*)",
]);
const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/onboarding(.*)"]);

function externalReturnUrl(req: NextRequest): string {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") ?? "http";
  if (host) {
    return `${proto}://${host}${req.nextUrl.pathname}${req.nextUrl.search}`;
  }
  return req.url;
}

const publishableKey = clerkPublishableKey();
// Edge middleware only sees env vars available when the bundle loads; pass key explicitly.
const clerkEnabled = isClerkEnabled() && Boolean(publishableKey);

const protectedMiddleware = clerkMiddleware(
  async (auth, req) => {
    if (isProtectedRoute(req) && !isPublicRoute(req)) {
      const { userId } = await auth();
      if (!userId) {
        return auth().redirectToSignIn({ returnBackUrl: externalReturnUrl(req) });
      }
    }
  },
  {
    signInUrl: "/sign-in",
    signUpUrl: "/sign-up",
    publishableKey,
  },
);

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  if (!clerkEnabled) {
    return NextResponse.next();
  }
  return protectedMiddleware(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
