"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
  useQuery,
} from "convex/react";
import { api } from "@/convex/_generated/api";

export default function Home() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-start gap-8 px-6 py-24">
      <div className="flex flex-col items-start gap-6">
        <span className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium uppercase tracking-widest text-zinc-500">
          Coming soon
        </span>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          LendLoop
        </h1>
        <p className="max-w-xl text-lg leading-8 text-zinc-600">
          A simple place to lend, borrow, and keep good things in use.
        </p>
      </div>

      <div className="w-full max-w-xl rounded-xl border border-zinc-200 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Authentication</p>
            <p className="mt-1 text-sm text-zinc-600">
              <AuthLoading>Checking session...</AuthLoading>
              <Unauthenticated>Signed out</Unauthenticated>
              <Authenticated>Signed in</Authenticated>
            </p>
          </div>
          <Unauthenticated>
            <SignInButton mode="modal">
              <button
                type="button"
                className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
              >
                Sign in
              </button>
            </SignInButton>
          </Unauthenticated>
          <Authenticated>
            <UserButton />
          </Authenticated>
        </div>

        <Authenticated>
          <WhoAmI />
        </Authenticated>
      </div>
    </section>
  );
}

function WhoAmI() {
  const identity = useQuery(api.debug.whoami, {});

  return (
    <pre className="mt-4 overflow-x-auto rounded-lg bg-zinc-50 p-4 text-xs text-zinc-700">
      {identity === undefined
        ? "Loading identity..."
        : JSON.stringify(identity, null, 2)}
    </pre>
  );
}
