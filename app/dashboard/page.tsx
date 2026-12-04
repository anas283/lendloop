"use client";

import { SignInButton } from "@clerk/nextjs";
import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
  useQuery,
} from "convex/react";
import { api } from "@/convex/_generated/api";

export default function DashboardPage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-6 py-24">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>

      <AuthLoading>
        <p className="text-zinc-600">Checking session...</p>
      </AuthLoading>

      <Unauthenticated>
        <p className="text-zinc-600">Sign in to view your dashboard.</p>
        <SignInButton mode="modal">
          <button
            type="button"
            className="mt-4 rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
          >
            Sign in
          </button>
        </SignInButton>
      </Unauthenticated>

      <Authenticated>
        <DashboardContent />
      </Authenticated>
    </section>
  );
}

function DashboardContent() {
  const me = useQuery(api.users.me, {});

  if (me === undefined) {
    return <p className="text-zinc-600">Loading profile...</p>;
  }

  if (me === null) {
    return <p className="text-zinc-600">Syncing your profile...</p>;
  }

  return (
    <div className="w-full max-w-xl rounded-xl border border-zinc-200 p-6">
      <p className="text-sm font-medium">Current role</p>
      <p className="mt-1 text-2xl font-semibold capitalize">{me.role}</p>
      <p className="mt-4 text-sm text-zinc-600">
        {me.name ? `${me.name} · ` : ""}
        {me.email}
      </p>
      <p className="mt-1 text-sm text-zinc-500">
        Trusted lender: {me.trustedLender ? "Yes" : "No"}
      </p>
    </div>
  );
}
