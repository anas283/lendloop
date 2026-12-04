"use client";

import type { FunctionReturnType } from "convex/server";
import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { api } from "@/convex/_generated/api";

type IncomingRequest = FunctionReturnType<
  typeof api.requests.incomingRequests
>[number];
type MyRequest = FunctionReturnType<typeof api.requests.myRequests>[number];
type AdminLoan = FunctionReturnType<typeof api.requests.adminLoans>[number];
type RequestStatus = IncomingRequest["status"];

const statusStyles: Record<RequestStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  declined: "bg-zinc-100 text-zinc-600",
  returned: "bg-sky-50 text-sky-700",
};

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

function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

function LoadingState({ label }: { label: string }) {
  return <p className="mt-4 text-sm text-zinc-500">Loading {label}...</p>;
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="mt-4 rounded-xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500">
      {children}
    </p>
  );
}

export function RequestsPanel({ isAdmin }: { isAdmin: boolean }) {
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

      {isAdmin ? (
        <QueryErrorBoundary label="all loans">
          <AdminLoans />
        </QueryErrorBoundary>
      ) : null}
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
    <li className="rounded-xl border border-zinc-200 p-4">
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
                className="rounded-full bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
              >
                {busy === "approve" ? "Approving..." : "Approve"}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() =>
                  run("decline", () =>
                    declineRequest({ requestId: request._id }),
                  )
                }
                className="rounded-full border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                {busy === "decline" ? "Declining..." : "Decline"}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                run("return", () => markReturned({ requestId: request._id }))
              }
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-50 disabled:opacity-50"
            >
              {busy === "return" ? "Marking returned..." : "Mark returned"}
            </button>
          )}
        </div>
      ) : null}

      {error ? (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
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
          <Link href="/" className="font-medium text-zinc-900 underline">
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
    <li className="rounded-xl border border-zinc-200 p-4">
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

function AdminLoans() {
  const requests = useQuery(api.requests.adminLoans, {});

  return (
    <section className="border-t border-zinc-200 pt-6">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold tracking-tight">All loans</h3>
        <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-white">
          Admin
        </span>
      </div>
      <p className="mt-1 text-sm text-zinc-600">
        Every request across the platform, newest first.
      </p>

      {requests === undefined ? (
        <LoadingState label="all loans" />
      ) : requests.length === 0 ? (
        <EmptyState>No requests have been made yet.</EmptyState>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {requests.map((request) => (
            <AdminLoanCard key={request._id} request={request} />
          ))}
        </ul>
      )}
    </section>
  );
}

function AdminLoanCard({ request }: { request: AdminLoan }) {
  return (
    <li className="rounded-xl border border-zinc-200 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-medium">
            {request.tool?.name ?? "Tool no longer listed"}
          </h4>
          <p className="mt-1 text-sm text-zinc-600">
            Borrower: {personLabel(request.borrower, "Unknown borrower")}
          </p>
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
