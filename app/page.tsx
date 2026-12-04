"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { RequestBorrowModal } from "@/components/RequestBorrowModal";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type RequestTarget = { _id: Id<"tools">; name: string };

export default function Home() {
  const [category, setCategory] = useState("");
  const [requestTarget, setRequestTarget] = useState<RequestTarget | null>(
    null,
  );
  const trimmedCategory = category.trim();

  const tools = useQuery(
    api.tools.listPublic,
    trimmedCategory ? { category: trimmedCategory } : {},
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-16">
      <section className="flex flex-col gap-6 border-b border-zinc-200 pb-12">
        <span className="w-fit rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium uppercase tracking-widest text-zinc-500">
          Community lending
        </span>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
              LendLoop
            </h1>
            <p className="max-w-xl text-lg leading-8 text-zinc-600">
              A simple place to lend, borrow, and keep good things in use.
            </p>
          </div>

          <div className="flex items-center gap-3">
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
              <Link
                href="/dashboard"
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-50"
              >
                Dashboard
              </Link>
              <UserButton />
            </Authenticated>
          </div>
        </div>
      </section>

      <section className="pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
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
              className="mb-1 block text-sm font-medium text-zinc-700"
            >
              Filter by category
            </label>
            <input
              id="category-filter"
              type="search"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. Garden"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
            />
          </div>
        </div>

        {tools === undefined ? (
          <p className="mt-8 text-sm text-zinc-500">Loading tools...</p>
        ) : tools.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-zinc-300 p-8 text-sm text-zinc-500">
            {trimmedCategory
              ? `No available tools in "${trimmedCategory}".`
              : "No tools are available yet."}
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <li
                key={tool._id}
                className="flex flex-col rounded-xl border border-zinc-200 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-medium">{tool.name}</h3>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-700">
                    {tool.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-500">{tool.category}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3">
                  <p className="text-sm text-zinc-600">
                    Condition: {tool.condition}
                  </p>

                  <Authenticated>
                    <button
                      type="button"
                      onClick={() =>
                        setRequestTarget({
                          _id: tool._id,
                          name: tool.name,
                        })
                      }
                      className="rounded-full bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
                    >
                      Request
                    </button>
                  </Authenticated>
                  <Unauthenticated>
                    <SignInButton mode="modal">
                      <button
                        type="button"
                        className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-50"
                      >
                        Sign in to request
                      </button>
                    </SignInButton>
                  </Unauthenticated>
                </div>
              </li>
            ))}
          </ul>
        )}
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
