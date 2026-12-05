"use client";

import type { FunctionReturnType } from "convex/server";
import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback";
import {
  dangerButtonClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { api } from "@/convex/_generated/api";

type IncomingRequest = FunctionReturnType<
  typeof api.requests.incomingRequests
>[number];
type MyRequest = FunctionReturnType<typeof api.requests.myRequests>[number];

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
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Requests &amp; loans
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          Approve or decline requests for your tools, and track what you have
          asked to borrow.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <QueryErrorBoundary label="incoming requests">
          <IncomingRequests />
        </QueryErrorBoundary>

        <QueryErrorBoundary label="your requests">
          <MyRequests />
        </QueryErrorBoundary>
      </div>
    </section>
  );
}

function IncomingRequests() {
  const requests = useQuery(api.requests.incomingRequests, {});

  return (
    <section>
      <h3 className="text-lg font-semibold tracking-tight">
        Incoming requests
      </h3>
      <p className="mt-1 text-sm text-zinc-600">
        People asking to borrow tools you own.
      </p>

      {requests === undefined ? (
        <LoadingState label="incoming requests" />
      ) : requests.length === 0 ? (
        <EmptyState>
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
    <li className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-medium">
            {request.tool?.name ?? "Tool no longer listed"}
          </h4>
          <p className="mt-1 text-sm text-zinc-600">
            {personLabel(request.borrower, "Unknown borrower")}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            {formatRange(request.startDate, request.endDate)}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      {request.status === "pending" || request.status === "approved" ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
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
                className={`px-3 py-1.5 ${primaryButtonClass}`}
              >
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
                className={`px-3 py-1.5 ${dangerButtonClass}`}
              >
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
              className={`px-3 py-1.5 ${secondaryButtonClass}`}
            >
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
    <section>
      <h3 className="text-lg font-semibold tracking-tight">My requests</h3>
      <p className="mt-1 text-sm text-zinc-600">
        Tools you have asked to borrow.
      </p>

      {requests === undefined ? (
        <LoadingState label="your requests" />
      ) : requests.length === 0 ? (
        <EmptyState>
          You have not requested anything yet.{" "}
          <Link
            href="/"
            className="rounded font-medium text-zinc-900 underline underline-offset-2 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2"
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
    <li className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-medium">
            {request.tool?.name ?? "Tool no longer listed"}
          </h4>
          <p className="mt-1 text-sm text-zinc-600">
            Owner: {personLabel(request.owner, "Unknown owner")}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            {formatRange(request.startDate, request.endDate)}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>
    </li>
  );
}
