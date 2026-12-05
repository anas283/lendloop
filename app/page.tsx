"use client";

import { SignInButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { RequestBorrowModal } from "@/components/RequestBorrowModal";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Compass,
  Leaf,
  Package,
  Plus,
  Repeat,
  Search,
  X,
} from "@/components/ui/icons";
import { inputClass, primaryButtonClass } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToolAvatar } from "@/components/ui/tool-icon";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type RequestTarget = { _id: Id<"tools">; name: string };

const STEPS = [
  {
    icon: Package,
    title: "List it",
    body: "Add a tool you already own — a drill, a tent, a stand mixer. It appears in the shared library right away.",
  },
  {
    icon: CalendarDays,
    title: "Request it",
    body: "Pick the dates you need and send one request. Overlapping requests are caught for you.",
  },
  {
    icon: Repeat,
    title: "Return it",
    body: "Pick it up, use it well, hand it back. The tool goes back into the loop for the next neighbor.",
  },
];

const cardButtonClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-forest px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2";

const cardSecondaryButtonClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-forest/30 hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2";

export default function Home() {
  const [category, setCategory] = useState("");
  const [requestTarget, setRequestTarget] = useState<RequestTarget | null>(
    null,
  );
  const trimmedCategory = category.trim();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-5 sm:px-6 sm:pt-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-forest-deep text-cream shadow-[0_45px_120px_-55px_rgba(8,47,36,0.85)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 grain"
        />
        <div
          aria-hidden
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-lime/20 blur-[100px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-forest/60 blur-[90px]"
        />

        <div className="relative grid gap-14 px-6 py-14 sm:px-10 sm:py-18 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-14 lg:py-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-cream/5 px-3 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-cream/80">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
              </span>
              Community tool library
            </span>

            <h1 className="mt-6 font-display text-[2.4rem] leading-[1.03] tracking-tight text-balance sm:text-6xl lg:text-[4.25rem]">
              Borrow what
              <br />
              you need.
              <span className="mt-1 block text-balance italic text-lime">
                Lend what you keep.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-cream/75 sm:text-lg sm:leading-8">
              Your neighborhood already owns almost everything. LendLoop makes
              it easy to share it — one request, one handoff, one loop at a
              time.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 text-sm font-semibold text-forest-deep shadow-[0_18px_34px_-18px_rgba(220,242,122,0.9)] transition hover:-translate-y-px hover:bg-[#e6f79a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-forest-deep"
              >
                Browse the library
                <ArrowRight className="h-4 w-4" />
              </a>

              <Authenticated>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 px-5 py-3 text-sm font-medium text-cream transition hover:border-cream/40 hover:bg-cream/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/50 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-deep"
                >
                  Open dashboard
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Authenticated>
              <Unauthenticated>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 px-5 py-3 text-sm font-medium text-cream transition hover:border-cream/40 hover:bg-cream/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/50 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-deep"
                  >
                    Sign in to borrow
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </SignInButton>
              </Unauthenticated>
            </div>

            <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-cream/70">
              <li className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-lime" />
                No fees
              </li>
              <li className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-lime" />
                Neighbor-run
              </li>
              <li className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-lime" />
                Built to return
              </li>
            </ul>
          </div>

          <div
            aria-hidden="true"
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="absolute -right-6 -top-8 h-52 w-52 rounded-full border border-cream/10" />
            <div className="absolute -right-2 top-4 h-32 w-32 rounded-full border border-cream/10" />
            <div className="absolute -bottom-10 left-2 h-44 w-44 rounded-full bg-lime/10 blur-2xl" />

            <div className="relative mx-auto w-[88%] rotate-[-2deg] rounded-[1.75rem] bg-surface p-5 text-ink shadow-[0_45px_90px_-30px_rgba(0,0,0,0.65)] sm:p-6">
              <div className="flex items-center gap-3">
                <ToolAvatar
                  name="Cordless drill"
                  category="Tools"
                  size="md"
                />
                <div>
                  <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                    Tools · Good
                  </p>
                  <h2 className="font-display text-xl font-semibold leading-tight">
                    Cordless drill
                  </h2>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-muted">
                18V with two batteries and a full bit set. Happy to lend for
                weekend projects.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-line bg-parchment/70 px-3 py-2.5">
                  <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                    From
                  </p>
                  <p className="mt-0.5 text-sm font-medium">Mar 14</p>
                </div>
                <div className="rounded-xl border border-line bg-parchment/70 px-3 py-2.5">
                  <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                    Until
                  </p>
                  <p className="mt-0.5 text-sm font-medium">Mar 17</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-forest px-4 py-3 text-cream">
                <span className="text-sm font-medium">Request to borrow</span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-forest-deep">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="animate-float absolute -right-1 top-8 hidden w-52 rounded-2xl bg-surface p-3 text-ink shadow-[0_25px_60px_-25px_rgba(0,0,0,0.55)] ring-1 ring-black/5 sm:-right-4 sm:block">
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#e6f2e8] text-[#17663f]">
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold">Request approved</p>
                  <p className="text-[0.625rem] text-muted">
                    Mar 14 – 17 · Cordless drill
                  </p>
                </div>
              </div>
            </div>

            <div className="animate-float-delayed absolute -bottom-2 left-0 flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-deep shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] sm:-left-4">
              <Repeat className="h-4 w-4" />
              Returned to the loop
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mt-16 scroll-mt-24 sm:mt-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <Leaf className="h-3.5 w-3.5 text-forest" />
              How it works
            </span>
            <h2 className="mt-3 font-display text-3xl tracking-tight text-balance sm:text-4xl">
              Three steps, one loop.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted sm:text-base">
              Everything you need to share a tool, without a group chat or a
              spreadsheet.
            </p>
          </div>
          <p className="hidden whitespace-nowrap rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-muted sm:inline-flex">
            No fees · No apps · Just neighbors
          </p>
        </div>

        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(20,33,27,0.04)] transition duration-300 hover:-translate-y-1 hover:border-forest/25 hover:shadow-[0_24px_48px_-30px_rgba(8,47,36,0.45)]"
              >
                <div
                  aria-hidden
                  className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-lime/20 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="relative flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest-soft text-forest">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-3xl font-medium text-line">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="relative mt-5 font-display text-xl font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="relative mt-1.5 text-sm leading-6 text-muted">
                  {step.body}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section id="catalog" className="mt-16 scroll-mt-24 sm:mt-24">
        <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <Compass className="h-3.5 w-3.5 text-forest" />
              The library
            </span>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Available now
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Borrowed tools step out of the loop until they are returned.
            </p>
          </div>

          <div className="w-full sm:w-72">
            <label
              htmlFor="category-filter"
              className="mb-1.5 block text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Search by category
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="category-filter"
                type="search"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="e.g. Garden or tools"
                className={`${inputClass} pl-10 pr-9 [&::-webkit-search-cancel-button]:hidden`}
              />
              {category ? (
                <button
                  type="button"
                  onClick={() => setCategory("")}
                  aria-label="Clear category search"
                  className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <QueryErrorBoundary label="available tools">
          <AvailableTools
            category={trimmedCategory}
            onRequest={setRequestTarget}
            onClear={() => setCategory("")}
          />
        </QueryErrorBoundary>
      </section>

      <section className="relative mt-16 overflow-hidden rounded-[2rem] border border-line bg-parchment p-8 sm:mt-20 sm:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-line/80"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 right-16 h-64 w-64 rounded-full bg-lime/20 blur-3xl"
        />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="eyebrow">
              <Repeat className="h-3.5 w-3.5 text-forest" />
              Keep the loop going
            </span>
            <h2 className="mt-3 font-display text-3xl tracking-tight text-balance sm:text-4xl">
              Got something gathering dust?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
              A ladder, a projector, a pasta maker. List it in under a minute
              and let a neighbor put it to work.
            </p>
          </div>

          <Authenticated>
            <Link
              href="/dashboard"
              className={`${primaryButtonClass} shrink-0 px-5 py-3`}
            >
              <Plus className="h-4 w-4" />
              List a tool
            </Link>
          </Authenticated>
          <Unauthenticated>
            <SignInButton mode="modal">
              <button
                type="button"
                className={`${primaryButtonClass} shrink-0 px-5 py-3`}
              >
                Start lending
                <ArrowRight className="h-4 w-4" />
              </button>
            </SignInButton>
          </Unauthenticated>
        </div>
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

function AvailableTools({
  category,
  onRequest,
  onClear,
}: {
  category: string;
  onRequest: (target: RequestTarget) => void;
  onClear: () => void;
}) {
  const tools = useQuery(
    api.tools.listPublic,
    category ? { category } : {},
  );

  if (tools === undefined) {
    return (
      <>
        <p role="status" aria-live="polite" className="sr-only">
          Loading tools…
        </p>
        <ul
          aria-hidden="true"
          className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <li
              key={index}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="skeleton h-12 w-12 rounded-2xl" />
                <div className="skeleton h-6 w-20 rounded-full" />
              </div>
              <div className="skeleton mt-5 h-5 w-3/5 rounded-md" />
              <div className="skeleton mt-2 h-3.5 w-2/5 rounded-md" />
              <div className="skeleton mt-5 h-3.5 w-4/5 rounded-md" />
              <div className="mt-6 border-t border-line/70 pt-4">
                <div className="skeleton h-7 w-24 rounded-full" />
              </div>
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (tools.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-start gap-5 rounded-3xl border border-dashed border-[#d8d0bd] bg-parchment/70 p-8 sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-soft text-forest">
          <Search className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-2xl tracking-tight">
            {category ? `No matches for “${category}”` : "The shelves are quiet"}
          </h3>
          <p className="mt-1.5 max-w-lg text-sm leading-6 text-muted">
            {category
              ? `No available tools match "${category}". Try a different search, or clear it to see everything.`
              : "No tools are available yet. Be the first to add something to the loop."}
          </p>
        </div>
        {category ? (
          <button
            type="button"
            onClick={onClear}
            className={cardSecondaryButtonClass}
          >
            <X className="h-3.5 w-3.5" />
            Clear filter
          </button>
        ) : (
          <Link href="/dashboard" className={cardButtonClass}>
            <Plus className="h-3.5 w-3.5" />
            List the first tool
          </Link>
        )}
      </div>
    );
  }

  return (
    <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <li
          key={tool._id}
          className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(20,33,27,0.04)] transition duration-300 hover:-translate-y-1 hover:border-forest/25 hover:shadow-[0_26px_52px_-32px_rgba(8,47,36,0.5)]"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-lime/20 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
          />

          <div className="relative flex items-start justify-between gap-3">
            <ToolAvatar
              name={tool.name}
              category={tool.category}
              size="md"
            />
            <StatusBadge status={tool.status} />
          </div>

          <h3 className="relative mt-4 font-display text-xl font-semibold tracking-tight text-ink">
            {tool.name}
          </h3>
          <p className="relative mt-1 text-sm text-muted">{tool.category}</p>

          <p className="relative mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
            <Check className="h-3.5 w-3.5 text-forest" />
            Condition · {tool.condition}
          </p>

          <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-line/70 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <Leaf className="h-3.5 w-3.5 text-forest/70" />
              Shared by a neighbor
            </span>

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
                className={cardButtonClass}
              >
                Request
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton mode="modal">
                <button
                  type="button"
                  aria-label={`Sign in to request ${tool.name}`}
                  className={cardSecondaryButtonClass}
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
