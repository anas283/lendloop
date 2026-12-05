"use client";

import type { FunctionReturnType } from "convex/server";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback";
import {
  Package,
  Repeat,
  ShieldCheck,
  Trash,
  Users,
} from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToolAvatar } from "@/components/ui/tool-icon";
import { api } from "@/convex/_generated/api";

type AdminListing = FunctionReturnType<typeof api.tools.adminListings>[number];
type AdminLoan = FunctionReturnType<typeof api.requests.adminLoans>[number];
type AdminUser = FunctionReturnType<typeof api.users.list>[number];

const tableWrapper =
  "mt-4 overflow-x-auto rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(20,33,27,0.04)]";
const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted";
const tdClass = "whitespace-nowrap px-4 py-3.5 text-sm";

const tableDangerButton =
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

function initial(value: string) {
  return value.trim().charAt(0).toUpperCase() || "?";
}

function SectionHeader({
  icon,
  title,
  description,
  count,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  count?: number;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest-soft text-forest">
          {icon}
        </span>
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight">
            {title}
          </h3>
          <p className="mt-0.5 text-xs leading-5 text-muted sm:text-sm">
            {description}
          </p>
        </div>
      </div>
      {typeof count === "number" ? (
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-muted">
          {count}
        </span>
      ) : null}
    </div>
  );
}

export function AdminPanel() {
  return (
    <div className="flex w-full flex-col gap-10">
      <div className="flex flex-col gap-2">
        <span className="eyebrow">
          <ShieldCheck className="h-3.5 w-3.5 text-forest" />
          Admin console
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-3xl tracking-tight">Admin</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-forest-deep">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin only
          </span>
        </div>
        <p className="max-w-xl text-sm leading-6 text-muted">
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
      <SectionHeader
        icon={<Package className="h-5 w-5" />}
        title="All listings"
        description="Every tool on the platform, newest first."
        count={listings?.length}
      />

      {error ? <Alert className="mt-4">{error}</Alert> : null}

      {listings === undefined ? (
        <LoadingState label="listings" />
      ) : listings.length === 0 ? (
        <EmptyState icon={<Package className="h-5 w-5" />}>
          No tools have been listed yet.
        </EmptyState>
      ) : (
        <div className={tableWrapper}>
          <table className="w-full text-left">
            <thead className="border-b border-line bg-parchment/70">
              <tr>
                <th className={thClass}>Tool</th>
                <th className={thClass}>Owner</th>
                <th className={thClass}>Category</th>
                <th className={thClass}>Condition</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {listings.map((tool) => (
                <tr
                  key={tool._id}
                  className="transition-colors hover:bg-canvas/60"
                >
                  <td className={`${tdClass} font-medium`}>
                    <div className="flex items-center gap-2.5">
                      <ToolAvatar
                        name={tool.name}
                        category={tool.category}
                        size="sm"
                      />
                      <span>{tool.name}</span>
                    </div>
                  </td>
                  <td className={tdClass}>
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest-soft text-[0.625rem] font-semibold text-forest">
                        {initial(tool.ownerName ?? tool.ownerEmail ?? "?")}
                      </span>
                      <span>
                        <span className="block">
                          {tool.ownerName ?? "Unknown user"}
                        </span>
                        <span className="block text-xs text-muted">
                          {tool.ownerEmail ?? "No email"}
                        </span>
                      </span>
                    </div>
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
                      className={tableDangerButton}
                    >
                      <Trash className="h-3.5 w-3.5" />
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
      <SectionHeader
        icon={<Repeat className="h-5 w-5" />}
        title="All loans"
        description="Every request across the platform with its owner and borrower."
        count={loans?.length}
      />

      {loans === undefined ? (
        <LoadingState label="loans" />
      ) : loans.length === 0 ? (
        <EmptyState icon={<Repeat className="h-5 w-5" />}>
          No requests have been made yet.
        </EmptyState>
      ) : (
        <div className={tableWrapper}>
          <table className="w-full text-left">
            <thead className="border-b border-line bg-parchment/70">
              <tr>
                <th className={thClass}>Tool</th>
                <th className={thClass}>Owner</th>
                <th className={thClass}>Borrower</th>
                <th className={thClass}>Dates</th>
                <th className={thClass}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {loans.map((loan: AdminLoan) => (
                <tr
                  key={loan._id}
                  className="transition-colors hover:bg-canvas/60"
                >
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
      <SectionHeader
        icon={<Users className="h-5 w-5" />}
        title="Users"
        description="Toggle trusted-lender access for any account."
        count={users?.length}
      />

      {error ? <Alert className="mt-4">{error}</Alert> : null}

      {users === undefined ? (
        <LoadingState label="users" />
      ) : users.length === 0 ? (
        <EmptyState icon={<Users className="h-5 w-5" />}>
          No users have signed up yet.
        </EmptyState>
      ) : (
        <div className={tableWrapper}>
          <table className="w-full text-left">
            <thead className="border-b border-line bg-parchment/70">
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Email</th>
                <th className={thClass}>Role</th>
                <th className={thClass}>Trusted lender</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {users.map((user) => (
                <tr
                  key={user._id}
                  className="transition-colors hover:bg-canvas/60"
                >
                  <td className={tdClass}>
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest-soft text-[0.625rem] font-semibold text-forest">
                        {initial(user.name ?? user.email)}
                      </span>
                      <span className="font-medium">{user.name ?? "—"}</span>
                    </div>
                  </td>
                  <td className={tdClass}>{user.email}</td>
                  <td className={tdClass}>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
                        user.role === "admin"
                          ? "bg-forest-soft text-forest ring-forest/15"
                          : "bg-canvas text-ink-soft ring-line"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className={tdClass}>
                    <label className="inline-flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={user.trustedLender}
                        disabled={busyId !== null}
                        onChange={(event) =>
                          toggleTrusted(user, event.target.checked)
                        }
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden
                        className="relative h-6 w-11 rounded-full bg-[#ded7c6] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:content-[''] peer-checked:bg-forest peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-forest/40 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
                      />
                      <span className="text-sm text-ink-soft">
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
