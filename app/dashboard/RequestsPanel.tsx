"use client";

import type { FunctionReturnType } from "convex/server";
import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback";
import {
  CalendarDays,
  Check,
  Inbox,
  Repeat,
  Send,
  UserRound,
  X,
} from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToolAvatar } from "@/components/ui/tool-icon";
import { api } from "@/convex/_generated/api";

type IncomingRequest = FunctionReturnType<
  typeof api.requests.incomingRequests
>[number];
type MyRequest = FunctionReturnType<typeof api.requests.myRequests>[number];

const smallPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-forest px-3 py-1.5 text-xs font-semibold text-cream transition hover:bg-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const smallSecondary =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-forest/30 hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const smallDanger =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e9c8bc] bg-surface px-3 py-1.5 text-xs font-semibold text-[#a8402a] transition hover:bg-clay-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8402a]/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatRange(startDate: string, endDate: string) {
  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

function personLabel(
  person: { name: string | null; email: string } | null,
  fallback: string,
) {
  if (!person) return fallback;
  return person.name ? `${person.name} (${person.email})` : person.email;
}

export function RequestsPanel() {
  return (
    <section className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">
            <Repeat className="h-3.5 w-3.5 text-forest" />
            The exchange
          </span>
          <h2 className="mt-2 font-display text-2xl tracking-tight sm:text-3xl">
            Requests &amp; loans
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
            Approve or decline requests for your tools, and track what you have
            asked to borrow.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-parchment/50 p-4 sm:p-5">
          <QueryErrorBoundary label="incoming requests">
            <IncomingRequests />
          </QueryErrorBoundary>
        </div>

        <div className="rounded-3xl border border-line bg-parchment/50 p-4 sm:p-5">
          <QueryErrorBoundary label="your requests">
            <MyRequests />
          </QueryErrorBoundary>
        </div>
      </div>
    </section>
  );
}

function IncomingRequests() {
  const requests = useQuery(api.requests.incomingRequests, {});

  return (
    <section className="flex flex-col">
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest-soft text-forest">
            <Inbox className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight">
              Incoming requests
            </h3>
            <p className="mt-0.5 text-xs leading-5 text-muted sm:text-sm">
              People asking to borrow tools you own.
            </p>
          </div>
        </div>
        {requests === undefined ? null : (
          <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-muted">
            {requests.length}
          </span>
        )}
      </div>

      {requests === undefined ? (
        <LoadingState label="incoming requests" />
      ) : requests.length === 0 ? (
        <EmptyState icon={<Inbox className="h-5 w-5" />}>
          No incoming requests yet. When someone asks to borrow one of your
          tools, it will appear here.
        </EmptyState>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {requests.map((request) => (
            <IncomingRequestCard key={request._id} request={request} />
          ))}
        </ul>
      )}
    </section>
  );
}

function IncomingRequestCard({ request }: { request: IncomingRequest }) {
  const approveRequest = useMutation(api.requests.approveRequest);
  const declineRequest = useMutation(api.requests.declineRequest);
  const markReturned = useMutation(api.requests.markReturned);
  const [busy, setBusy] = useState<"approve" | "decline" | "return" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  async function run(
    action: "approve" | "decline" | "return",
    mutate: () => Promise<unknown>,
  ) {
    setError(null);
    setBusy(action);

    try {
      await mutate();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not update request",
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <li className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(20,33,27,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <ToolAvatar
            name={request.tool?.name ?? "Tool"}
            category={request.tool?.category ?? ""}
            size="sm"
          />
          <div className="min-w-0">
            <h4 className="font-display text-base font-semibold tracking-tight">
              {request.tool?.name ?? "Tool no longer listed"}
            </h4>
            <p className="mt-1 inline-flex items-start gap-1.5 break-all text-xs leading-5 text-muted">
              <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {personLabel(request.borrower, "Unknown borrower")}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              {formatRange(request.startDate, request.endDate)}
            </p>
          </div>
        </div>
        <StatusBadge status={request.status} />
      </div>

      {request.status === "pending" || request.status === "approved" ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
          {request.status === "pending" ? (
            <>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() =>
                  run("approve", () =>
                    approveRequest({ requestId: request._id }),
                  )
                }
                className={smallPrimary}
              >
                <Check className="h-3.5 w-3.5" />
                {busy === "approve" ? "Approving…" : "Approve"}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() =>
                  run("decline", () =>
                    declineRequest({ requestId: request._id }),
                  )
                }
                className={smallDanger}
              >
                <X className="h-3.5 w-3.5" />
                {busy === "decline" ? "Declining…" : "Decline"}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                run("return", () => markReturned({ requestId: request._id }))
              }
              className={smallSecondary}
            >
              <Repeat className="h-3.5 w-3.5" />
              {busy === "return" ? "Marking returned…" : "Mark returned"}
            </button>
          )}
        </div>
      ) : null}

      {error ? <Alert className="mt-3">{error}</Alert> : null}
    </li>
  );
}

function MyRequests() {
  const requests = useQuery(api.requests.myRequests, {});

  return (
    <section className="flex flex-col">
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest-soft text-forest">
            <Send className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight">
              My requests
            </h3>
            <p className="mt-0.5 text-xs leading-5 text-muted sm:text-sm">
              Tools you have asked to borrow.
            </p>
          </div>
        </div>
        {requests === undefined ? null : (
          <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-muted">
            {requests.length}
          </span>
        )}
      </div>

      {requests === undefined ? (
        <LoadingState label="your requests" />
      ) : requests.length === 0 ? (
        <EmptyState icon={<Send className="h-5 w-5" />}>
          You have not requested anything yet.{" "}
          <Link
            href="/#catalog"
            className="rounded font-semibold text-forest underline underline-offset-2 transition-colors hover:text-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
          >
            Browse available tools
          </Link>
          .
        </EmptyState>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {requests.map((request) => (
            <MyRequestCard key={request._id} request={request} />
          ))}
        </ul>
      )}
    </section>
  );
}

function MyRequestCard({ request }: { request: MyRequest }) {
  return (
    <li className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(20,33,27,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <ToolAvatar
            name={request.tool?.name ?? "Tool"}
            category={request.tool?.category ?? ""}
            size="sm"
          />
          <div className="min-w-0">
            <h4 className="font-display text-base font-semibold tracking-tight">
              {request.tool?.name ?? "Tool no longer listed"}
            </h4>
            <p className="mt-1 inline-flex items-start gap-1.5 break-all text-xs leading-5 text-muted">
              <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Owner: {personLabel(request.owner, "Unknown owner")}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              {formatRange(request.startDate, request.endDate)}
            </p>
          </div>
        </div>
        <StatusBadge status={request.status} />
      </div>
    </li>
  );
}
