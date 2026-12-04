"use client";

import { useAuth as useClerkAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useCallback, type ReactNode } from "react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

if (!convexUrl) {
  throw new Error("Missing NEXT_PUBLIC_CONVEX_URL in your .env.local file");
}

const convex = new ConvexReactClient(convexUrl);

/**
 * Clerk's default session token carries `aud: "convex"` but not the profile
 * claims Convex needs. Always request the `convex` JWT template, which adds
 * `email` and `name` to the identity returned by ctx.auth.getUserIdentity().
 *
 * Without this, ConvexProviderWithClerk skips the template when it sees
 * `aud === "convex"` and uses the bare session token.
 */
function useConvexAuthWithClaims() {
  const auth = useClerkAuth();
  const clerkGetToken = auth.getToken;

  const getToken = useCallback(
    (options?: { template?: "convex"; skipCache?: boolean }) =>
      clerkGetToken({
        template: "convex",
        skipCache: options?.skipCache,
      }),
    [clerkGetToken],
  );

  return { ...auth, getToken };
}

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return (
    <ConvexProviderWithClerk
      client={convex}
      useAuth={useConvexAuthWithClaims}
    >
      {children}
    </ConvexProviderWithClerk>
  );
}
