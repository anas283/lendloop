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
  dangerButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AdminPanel } from "./AdminPanel";
import { RequestsPanel } from "./RequestsPanel";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";

export default function DashboardPage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-4 py-10 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-zinc-600">
          Manage your listings, review requests, and track loans.
        </p>
      </div>

      <AuthLoading>
        <LoadingState label="your session" />
      </AuthLoading>

      <Unauthenticated>
        <EmptyState className="w-full">
          <span className="block">Sign in to view your dashboard.</span>
          <SignInButton mode="modal">
            <button type="button" className={`mt-4 ${primaryButtonClass}`}>
              Sign in
            </button>
          </SignInButton>
        </EmptyState>
      </Unauthenticated>

      <Authenticated>
        <DashboardContent />
      </Authenticated>
    </section>
  );
}

function DashboardContent() {
  const me = useQuery(api.users.me, {});
  const [tab, setTab] = useState<"overview" | "admin">("overview");

  if (me === undefined) {
    return <LoadingState label="your profile" />;
  }

  if (me === null) {
    return (
      <p
        role="status"
        aria-live="polite"
        className="mt-4 flex items-center gap-2 text-sm text-zinc-500"
      >
        <span
          aria-hidden
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600"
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
        className="flex items-center gap-1 overflow-x-auto border-b border-zinc-200"
      >
        <DashboardTab
          id="tab-overview"
          label="Overview"
          active={activeTab === "overview"}
          onClick={() => setTab("overview")}
        />
        {isAdmin ? (
          <DashboardTab
            id="tab-admin"
            label="Admin"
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
            <div className="w-full rounded-xl border border-zinc-200 bg-white p-5 sm:max-w-xl sm:p-6">
              <p className="text-sm font-medium text-zinc-800">Current role</p>
              <p className="mt-1 text-2xl font-semibold capitalize">
                {me.role}
              </p>
              <p className="mt-4 text-sm text-zinc-600">
                {me.name ? `${me.name} · ` : ""}
                {me.email}
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Trusted lender: {me.trustedLender ? "Yes" : "No"}
              </p>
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
  active,
  onClick,
}: {
  id: string;
  label: string;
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
      className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2 ${
        active
          ? "border-zinc-900 text-zinc-900"
          : "border-transparent text-zinc-500 hover:text-zinc-900"
      }`}
    >
      {label}
    </button>
  );
}

function ToolManager({ userId }: { userId: Id<"users"> }) {
  return (
    <>
      <CreateToolForm />

      <QueryErrorBoundary label="your listings">
        <MyListings userId={userId} />
      </QueryErrorBoundary>
    </>
  );
}

function MyListings({ userId }: { userId: Id<"users"> }) {
  const listings = useQuery(api.tools.myListings, {});

  return (
    <section>
      <h2 className="text-2xl font-semibold tracking-tight">My listings</h2>

      {listings === undefined ? (
        <LoadingState label="listings" />
      ) : listings.length === 0 ? (
        <EmptyState>You have not listed any tools yet.</EmptyState>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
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
    <section className="w-full rounded-xl border border-zinc-200 bg-white p-5 sm:max-w-2xl sm:p-6">
      <h2 className="text-2xl font-semibold tracking-tight">List a tool</h2>
      <p className="mt-1 text-sm text-zinc-600">
        New listings start as available.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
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
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={inputClass}
          />
        </label>

        {error ? <Alert>{error}</Alert> : null}

        <button
          type="submit"
          disabled={saving}
          className={`w-fit ${primaryButtonClass}`}
        >
          {saving ? "Adding…" : "Add tool"}
        </button>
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
      <li className="rounded-xl border border-zinc-300 bg-white p-4 sm:p-5">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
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
    <li className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium">{tool.name}</h3>
            <StatusBadge status={tool.status} />
          </div>
          <p className="mt-1 text-sm text-zinc-500">
            {tool.category} · {tool.condition}
          </p>
        </div>

        {isOwner ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={secondaryButtonClass}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              aria-label={`Delete ${tool.name}`}
              className={dangerButtonClass}
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>

      <p className="mt-3 text-sm leading-6 text-zinc-600">{tool.description}</p>
      {error ? <Alert className="mt-2">{error}</Alert> : null}
    </li>
  );
}
