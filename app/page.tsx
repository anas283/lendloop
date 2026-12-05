"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { RequestBorrowModal } from "@/components/RequestBorrowModal";
import { EmptyState, LoadingState } from "@/components/ui/feedback";
import { inputClass } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type RequestTarget = { _id: Id<"tools">; name: string };

export default function Home() {
  const [category, setCategory] = useState("");
  const [requestTarget, setRequestTarget] = useState<RequestTarget | null>(
    null,
  );
  const trimmedCategory = category.trim();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      <section className="flex flex-col gap-6 border-b border-zinc-200 pb-10 sm:pb-12">
        <span className="w-fit rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium uppercase tracking-widest text-zinc-500">
          Community lending
        </span>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              LendLoop
            </h1>
            <p className="max-w-xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
              A simple place to lend, borrow, and keep good things in use.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Unauthenticated>
              <SignInButton mode="modal">
                <button type="button" className={headerButtonClass}>
                  Sign in
                </button>
              </SignInButton>
            </Unauthenticated>
            <Authenticated>
              <Link href="/dashboard" className={headerLinkClass}>
                Dashboard
              </Link>
              <UserButton />
            </Authenticated>
          </div>
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-500">
          <span className="font-medium text-zinc-700">How it works</span>
          <span aria-hidden className="text-zinc-300">
            /
          </span>
          <span>List a tool</span>
          <span aria-hidden className="text-zinc-300">
            →
          </span>
          <span>Request a date range</span>
          <span aria-hidden className="text-zinc-300">
            →
          </span>
          <span>Owner approves</span>
          <span aria-hidden className="text-zinc-300">
            →
          </span>
          <span>Return it to the loop</span>
        </p>
      </section>

      <section className="pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Available tools
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Everything here is currently available to borrow.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <label
              htmlFor="category-filter"
              className="mb-1.5 block text-sm font-medium text-zinc-800"
            >
              Filter by category
            </label>
            <input
              id="category-filter"
              type="search"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. Garden"
              className={inputClass}
            />
          </div>
        </div>

        <QueryErrorBoundary label="available tools">
          <AvailableTools
            category={trimmedCategory}
            onRequest={setRequestTarget}
          />
        </QueryErrorBoundary>
      </section>

      {requestTarget ? (
        <RequestBorrowModal
          toolId={requestTarget._id}
          toolName={requestTarget.name}
          onClose={() => setRequestTarget(null)}
        />
      ) : null}
    </div>
  );
}

const headerButtonClass =
  "rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2";

const headerLinkClass =
  "rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2";

function AvailableTools({
  category,
  onRequest,
}: {
  category: string;
  onRequest: (target: RequestTarget) => void;
}) {
  const tools = useQuery(
    api.tools.listPublic,
    category ? { category } : {},
  );

  if (tools === undefined) {
    return <LoadingState label="tools" />;
  }

  if (tools.length === 0) {
    return (
      <EmptyState>
        {category
          ? `No available tools in "${category}".`
          : "No tools are available yet."}
      </EmptyState>
    );
  }

  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <li
          key={tool._id}
          className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-medium text-zinc-900">{tool.name}</h3>
            <StatusBadge status={tool.status} />
          </div>
          <p className="mt-1 text-sm text-zinc-500">{tool.category}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
            <p className="text-sm text-zinc-600">
              Condition: {tool.condition}
            </p>

            <Authenticated>
              <button
                type="button"
                aria-label={`Request to borrow ${tool.name}`}
                onClick={() =>
                  onRequest({
                    _id: tool._id,
                    name: tool.name,
                  })
                }
                className="rounded-full bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2"
              >
                Request
              </button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton mode="modal">
                <button
                  type="button"
                  aria-label={`Sign in to request ${tool.name}`}
                  className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2"
                >
                  Sign in to request
                </button>
              </SignInButton>
            </Unauthenticated>
          </div>
        </li>
      ))}
    </ul>
  );
}
