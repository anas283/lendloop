"use client";

import type { FunctionReturnType } from "convex/server";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback";
import { dangerButtonClass } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { api } from "@/convex/_generated/api";

type AdminListing = FunctionReturnType<typeof api.tools.adminListings>[number];
type AdminLoan = FunctionReturnType<typeof api.requests.adminLoans>[number];
type AdminUser = FunctionReturnType<typeof api.users.list>[number];

const tableWrapper =
  "mt-4 overflow-x-auto rounded-xl border border-zinc-200 bg-white";
const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500";
const tdClass = "whitespace-nowrap px-4 py-3 text-sm";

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

export function AdminPanel() {
  return (
    <div className="flex w-full flex-col gap-10">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">Admin</h2>
          <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-white">
            Admin only
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-600">
          Manage every listing, review all loans, and set trusted-lender access.
        </p>
      </div>

      <QueryErrorBoundary label="all listings">
        <AdminListings />
      </QueryErrorBoundary>

      <QueryErrorBoundary label="all loans">
        <AdminLoansTable />
      </QueryErrorBoundary>

      <QueryErrorBoundary label="users">
        <AdminUsers />
      </QueryErrorBoundary>
    </div>
  );
}

function AdminListings() {
  const listings = useQuery(api.tools.adminListings, {});
  const removeAnyTool = useMutation(api.tools.removeAnyTool);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRemove(tool: AdminListing) {
    if (
      !window.confirm(
        `Remove "${tool.name}" owned by ${tool.ownerEmail ?? "an unknown user"}?`,
      )
    ) {
      return;
    }

    setError(null);
    setBusyId(tool._id);

    try {
      await removeAnyTool({ toolId: tool._id });
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not remove tool",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <h3 className="text-lg font-semibold tracking-tight">All listings</h3>
      <p className="mt-1 text-sm text-zinc-600">
        Every tool on the platform, newest first.
      </p>

      {error ? <Alert className="mt-4">{error}</Alert> : null}

      {listings === undefined ? (
        <LoadingState label="listings" />
      ) : listings.length === 0 ? (
        <EmptyState>No tools have been listed yet.</EmptyState>
      ) : (
        <div className={tableWrapper}>
          <table className="w-full text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50">
              <tr>
                <th className={thClass}>Tool</th>
                <th className={thClass}>Owner</th>
                <th className={thClass}>Category</th>
                <th className={thClass}>Condition</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {listings.map((tool) => (
                <tr key={tool._id}>
                  <td className={`${tdClass} font-medium`}>{tool.name}</td>
                  <td className={tdClass}>
                    <span className="block">
                      {tool.ownerName ?? "Unknown user"}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      {tool.ownerEmail ?? "No email"}
                    </span>
                  </td>
                  <td className={tdClass}>{tool.category}</td>
                  <td className={tdClass}>{tool.condition}</td>
                  <td className={tdClass}>
                    <StatusBadge status={tool.status} />
                  </td>
                  <td className={tdClass}>
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => handleRemove(tool)}
                      aria-label={`Remove ${tool.name}`}
                      className={`px-3 py-1.5 ${dangerButtonClass}`}
                    >
                      {busyId === tool._id ? "Removing…" : "Remove"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function AdminLoansTable() {
  const loans = useQuery(api.requests.adminLoans, {});

  return (
    <section>
      <h3 className="text-lg font-semibold tracking-tight">All loans</h3>
      <p className="mt-1 text-sm text-zinc-600">
        Every request across the platform with its owner and borrower.
      </p>

      {loans === undefined ? (
        <LoadingState label="loans" />
      ) : loans.length === 0 ? (
        <EmptyState>No requests have been made yet.</EmptyState>
      ) : (
        <div className={tableWrapper}>
          <table className="w-full text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50">
              <tr>
                <th className={thClass}>Tool</th>
                <th className={thClass}>Owner</th>
                <th className={thClass}>Borrower</th>
                <th className={thClass}>Dates</th>
                <th className={thClass}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loans.map((loan: AdminLoan) => (
                <tr key={loan._id}>
                  <td className={`${tdClass} font-medium`}>
                    {loan.tool?.name ?? "Tool no longer listed"}
                  </td>
                  <td className={tdClass}>
                    {personLabel(loan.owner, "Unknown owner")}
                  </td>
                  <td className={tdClass}>
                    {personLabel(loan.borrower, "Unknown borrower")}
                  </td>
                  <td className={tdClass}>
                    {formatRange(loan.startDate, loan.endDate)}
                  </td>
                  <td className={tdClass}>
                    <StatusBadge status={loan.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function AdminUsers() {
  const users = useQuery(api.users.list, {});
  const markTrustedLender = useMutation(api.users.markTrustedLender);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggleTrusted(user: AdminUser, trustedLender: boolean) {
    setError(null);
    setBusyId(user._id);

    try {
      await markTrustedLender({ userId: user._id, trustedLender });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not update trusted lender",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <h3 className="text-lg font-semibold tracking-tight">Users</h3>
      <p className="mt-1 text-sm text-zinc-600">
        Toggle trusted-lender access for any account.
      </p>

      {error ? <Alert className="mt-4">{error}</Alert> : null}

      {users === undefined ? (
        <LoadingState label="users" />
      ) : users.length === 0 ? (
        <EmptyState>No users have signed up yet.</EmptyState>
      ) : (
        <div className={tableWrapper}>
          <table className="w-full text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50">
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Email</th>
                <th className={thClass}>Role</th>
                <th className={thClass}>Trusted lender</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {users.map((user) => (
                <tr key={user._id}>
                  <td className={`${tdClass} font-medium`}>
                    {user.name ?? "—"}
                  </td>
                  <td className={tdClass}>{user.email}</td>
                  <td className={tdClass}>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-700">
                      {user.role}
                    </span>
                  </td>
                  <td className={tdClass}>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg focus-within:ring-2 focus-within:ring-zinc-900/20">
                      <input
                        type="checkbox"
                        checked={user.trustedLender}
                        disabled={busyId !== null}
                        onChange={(event) =>
                          toggleTrusted(user, event.target.checked)
                        }
                        className="h-4 w-4 rounded border-zinc-300 accent-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2"
                      />
                      <span className="text-sm text-zinc-600">
                        {busyId === user._id
                          ? "Saving…"
                          : user.trustedLender
                            ? "Trusted"
                            : "Not trusted"}
                      </span>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
