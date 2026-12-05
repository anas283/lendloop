"use client";

import { SignInButton } from "@clerk/nextjs";
import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
  useMutation,
  useQuery,
} from "convex/react";
import { useState, type FormEvent } from "react";
import { QueryErrorBoundary } from "@/components/QueryErrorBoundary";
import { Alert, EmptyState, LoadingState } from "@/components/ui/feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/form";
import {
  CheckCircle,
  Inbox,
  LayoutGrid,
  Lock,
  Package,
  Pencil,
  Plus,
  Repeat,
  ShieldCheck,
  Sparkles,
  Trash,
} from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToolAvatar } from "@/components/ui/tool-icon";
import { AdminPanel } from "./AdminPanel";
import { RequestsPanel } from "./RequestsPanel";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";

const rowSecondaryButtonClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-forest/30 hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2";

const rowDangerButtonClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e9c8bc] bg-surface px-3 py-1.5 text-xs font-semibold text-[#a8402a] transition hover:bg-clay-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8402a]/30 focus-visible:ring-offset-2";

function initials(value: string) {
  const source = value.includes("@") ? value.split("@")[0] : value;
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  const letters = parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (letters || "?").toUpperCase();
}

export default function DashboardPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <header className="flex flex-col gap-2">
        <span className="eyebrow">
          <Sparkles className="h-3.5 w-3.5 text-forest" />
          Your space
        </span>
        <h1 className="font-display text-4xl tracking-tight text-balance sm:text-5xl">
          Dashboard
        </h1>
        <p className="max-w-xl text-sm leading-6 text-muted sm:text-base">
          Manage your listings, review requests, and track loans.
        </p>
      </header>

      <div className="mt-8 flex w-full flex-col gap-6">
        <AuthLoading>
          <DashboardSkeleton label="your session" />
        </AuthLoading>

        <Unauthenticated>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 shadow-[0_1px_2px_rgba(20,33,27,0.04)] sm:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-lime/20 blur-3xl"
            />
            <div className="relative max-w-md">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-soft text-forest">
                <Lock className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Sign in to view your dashboard
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Your listings, incoming requests, and active loans live here.
                Sign in to pick up where you left off.
              </p>
              <SignInButton mode="modal">
                <button
                  type="button"
                  className={`mt-6 ${primaryButtonClass}`}
                >
                  Sign in
                </button>
              </SignInButton>
            </div>
          </div>
        </Unauthenticated>

        <Authenticated>
          <DashboardContent />
        </Authenticated>
      </div>
    </section>
  );
}

function DashboardSkeleton({ label }: { label: string }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div aria-hidden="true" className="flex w-full flex-col gap-4">
        <div className="skeleton h-36 rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="skeleton h-32 rounded-2xl" />
          <div className="skeleton h-32 rounded-2xl" />
          <div className="skeleton h-32 rounded-2xl" />
        </div>
        <div className="skeleton h-48 rounded-3xl" />
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        Loading {label}…
      </p>
    </div>
  );
}

function DashboardContent() {
  const me = useQuery(api.users.me, {});
  const [tab, setTab] = useState<"overview" | "admin">("overview");

  if (me === undefined) {
    return <DashboardSkeleton label="your profile" />;
  }

  if (me === null) {
    return (
      <p
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-5 text-sm text-muted shadow-[0_1px_2px_rgba(20,33,27,0.04)]"
      >
        <span
          aria-hidden
          className="h-4 w-4 animate-spin rounded-full border-2 border-forest/20 border-t-forest"
        />
        Syncing your profile…
      </p>
    );
  }

  const isAdmin = me.role === "admin";
  const activeTab = isAdmin ? tab : "overview";

  return (
    <div className="flex w-full flex-col gap-8">
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="no-scrollbar inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1 shadow-[0_1px_2px_rgba(20,33,27,0.04)]"
      >
        <DashboardTab
          id="tab-overview"
          label="Overview"
          icon={<LayoutGrid className="h-4 w-4" />}
          active={activeTab === "overview"}
          onClick={() => setTab("overview")}
        />
        {isAdmin ? (
          <DashboardTab
            id="tab-admin"
            label="Admin"
            icon={<ShieldCheck className="h-4 w-4" />}
            active={activeTab === "admin"}
            onClick={() => setTab("admin")}
          />
        ) : null}
      </div>

      <div
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="flex w-full flex-col gap-8"
      >
        {activeTab === "admin" ? (
          <AdminPanel />
        ) : (
          <div className="flex w-full flex-col gap-10">
            <div className="flex flex-col gap-4">
              <ProfileCard me={me} />
              <QueryErrorBoundary label="your stats">
                <OverviewStats />
              </QueryErrorBoundary>
            </div>

            <ToolManager userId={me._id} />
            <RequestsPanel />
          </div>
        )}
      </div>
    </div>
  );
}

function DashboardTab({
  id,
  label,
  icon,
  active,
  onClick,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      id={id}
      role="tab"
      aria-selected={active}
      aria-controls={`panel-${id.replace("tab-", "")}`}
      onClick={onClick}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 ${
        active
          ? "bg-forest text-cream shadow-[0_10px_20px_-14px_rgba(8,47,36,0.9)]"
          : "text-ink-soft hover:bg-canvas hover:text-ink"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ProfileCard({ me }: { me: Doc<"users"> }) {
  const displayName = me.name || me.email;
  const isAdmin = me.role === "admin";

  return (
    <section className="relative overflow-hidden rounded-3xl bg-forest-deep p-6 text-cream shadow-[0_30px_70px_-45px_rgba(8,47,36,0.9)] sm:p-8">
      <div aria-hidden className="grain pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="hero-grid pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-lime/15 blur-3xl"
      />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-lime text-lg font-semibold text-forest-deep shadow-[0_16px_30px_-18px_rgba(0,0,0,0.6)]">
            {initials(displayName)}
          </span>
          <div className="min-w-0">
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-cream/55">
              Signed in as
            </p>
            <p className="mt-1 truncate font-display text-2xl font-semibold tracking-tight">
              {displayName}
            </p>
            {me.name ? (
              <p className="truncate text-sm text-cream/65">{me.email}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
              isAdmin
                ? "bg-lime text-forest-deep"
                : "border border-cream/25 bg-cream/5 text-cream/85"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {isAdmin ? "Admin" : "Member"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-cream/5 px-3 py-1.5 text-xs font-medium text-cream/85">
            <CheckCircle className="h-3.5 w-3.5 text-lime" />
            Trusted lender · {me.trustedLender ? "Yes" : "No"}
          </span>
        </div>
      </div>
    </section>
  );
}

function OverviewStats() {
  const listings = useQuery(api.tools.myListings, {});
  const incoming = useQuery(api.requests.incomingRequests, {});
  const myRequests = useQuery(api.requests.myRequests, {});

  const stats = [
    {
      label: "My listings",
      hint: "Tools you share",
      icon: Package,
      value: listings === undefined ? null : listings.length,
    },
    {
      label: "Pending requests",
      hint: "Waiting on you",
      icon: Inbox,
      value:
        incoming === undefined
          ? null
          : incoming.filter((request) => request.status === "pending").length,
    },
    {
      label: "Active loans",
      hint: "Borrowed by you",
      icon: Repeat,
      value:
        myRequests === undefined
          ? null
          : myRequests.filter((request) => request.status === "approved").length,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(20,33,27,0.04)]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-soft text-forest">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-muted">
                {stat.hint}
              </span>
            </div>
            <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink">
              {stat.value === null ? "—" : stat.value}
            </p>
            <p className="mt-0.5 text-sm text-muted">{stat.label}</p>
          </div>
        );
      })}
    </div>
  );
}

function ToolManager({ userId }: { userId: Id<"users"> }) {
  return (
    <div className="flex flex-col gap-10">
      <CreateToolForm />

      <QueryErrorBoundary label="your listings">
        <MyListings userId={userId} />
      </QueryErrorBoundary>
    </div>
  );
}

function MyListings({ userId }: { userId: Id<"users"> }) {
  const listings = useQuery(api.tools.myListings, {});

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">
            <Package className="h-3.5 w-3.5 text-forest" />
            Your shelf
          </span>
          <h2 className="mt-2 font-display text-2xl tracking-tight sm:text-3xl">
            My listings
          </h2>
        </div>
        {listings === undefined ? null : (
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">
            {listings.length} {listings.length === 1 ? "tool" : "tools"}
          </span>
        )}
      </div>

      {listings === undefined ? (
        <LoadingState label="listings" />
      ) : listings.length === 0 ? (
        <EmptyState icon={<Package className="h-5 w-5" />}>
          You have not listed any tools yet. Add your first one above and it
          will appear in the public library.
        </EmptyState>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {listings.map((tool) => (
            <ToolRow key={tool._id} tool={tool} userId={userId} />
          ))}
        </ul>
      )}
    </section>
  );
}

function CreateToolForm() {
  const createTool = useMutation(api.tools.create);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await createTool({ name, category, condition, description });
      setName("");
      setCategory("");
      setCondition("");
      setDescription("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add tool");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_1px_2px_rgba(20,33,27,0.04)]">
      <div className="flex items-start gap-4 border-b border-line/70 bg-parchment/60 p-5 sm:p-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest text-lime">
          <Plus className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            List a tool
          </h2>
          <p className="mt-1 text-sm text-muted">
            New listings start as available.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 p-5 sm:p-6"
      >
        <label className={labelClass}>
          Name
          <input
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Cordless drill"
            className={inputClass}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Category
            <input
              required
              maxLength={60}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. Tools"
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Condition
            <input
              required
              maxLength={60}
              value={condition}
              onChange={(event) => setCondition(event.target.value)}
              placeholder="e.g. Good"
              className={inputClass}
            />
          </label>
        </div>

        <label className={labelClass}>
          Description
          <textarea
            required
            maxLength={2000}
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What should a neighbor know? Batteries, accessories, pickup notes…"
            className={inputClass}
          />
        </label>

        {error ? <Alert>{error}</Alert> : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted">
            You can edit or pause a listing anytime.
          </p>
          <button
            type="submit"
            disabled={saving}
            className={`w-full sm:w-auto ${primaryButtonClass}`}
          >
            <Plus className="h-4 w-4" />
            {saving ? "Adding…" : "Add tool"}
          </button>
        </div>
      </form>
    </section>
  );
}

function ToolRow({
  tool,
  userId,
}: {
  tool: Doc<"tools">;
  userId: Id<"users">;
}) {
  const updateTool = useMutation(api.tools.update);
  const removeTool = useMutation(api.tools.remove);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(tool.name);
  const [category, setCategory] = useState(tool.category);
  const [condition, setCondition] = useState(tool.condition);
  const [description, setDescription] = useState(tool.description);
  const [status, setStatus] = useState<Doc<"tools">["status"]>(tool.status);

  const isOwner = tool.ownerId === userId;

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await updateTool({
        toolId: tool._id,
        name,
        category,
        condition,
        description,
        status,
      });
      setEditing(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save tool");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${tool.name}"?`)) {
      return;
    }

    setError(null);

    try {
      await removeTool({ toolId: tool._id });
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not delete tool",
      );
    }
  }

  if (editing) {
    return (
      <li className="rounded-2xl border border-forest/25 bg-surface p-4 shadow-sm ring-1 ring-forest/10 sm:p-5">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
            <Pencil className="h-4 w-4" />
            Editing listing
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={labelClass}>
              Name
              <input
                required
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Category
              <input
                required
                maxLength={60}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Condition
              <input
                required
                maxLength={60}
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <label className={labelClass}>
            Description
            <textarea
              required
              maxLength={2000}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className={`${labelClass} sm:w-52`}>
            Status
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as Doc<"tools">["status"])
              }
              className={inputClass}
            >
              <option value="available">Available</option>
              <option value="lent">Lent</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </label>

          {error ? <Alert>{error}</Alert> : null}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className={primaryButtonClass}
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className={secondaryButtonClass}
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="group rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(20,33,27,0.04)] transition hover:border-forest/20 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <ToolAvatar
            name={tool.name}
            category={tool.category}
            size="md"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-semibold tracking-tight">
                {tool.name}
              </h3>
              <StatusBadge status={tool.status} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {tool.category} · {tool.condition}
            </p>
          </div>
        </div>

        {isOwner ? (
          <div className="flex items-center gap-2 sm:shrink-0">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={rowSecondaryButtonClass}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              aria-label={`Delete ${tool.name}`}
              className={rowDangerButtonClass}
            >
              <Trash className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        ) : null}
      </div>

      <p className="mt-3 text-sm leading-6 text-ink-soft/85 sm:pl-[3.875rem]">
        {tool.description}
      </p>
      {error ? <Alert className="mt-3">{error}</Alert> : null}
    </li>
  );
}
