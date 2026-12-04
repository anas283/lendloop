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
import { AdminPanel } from "./AdminPanel";
import { RequestsPanel } from "./RequestsPanel";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";

const inputClass =
  "w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500";

export default function DashboardPage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-6 py-24">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>

      <AuthLoading>
        <p className="text-zinc-600">Checking session...</p>
      </AuthLoading>

      <Unauthenticated>
        <p className="text-zinc-600">Sign in to view your dashboard.</p>
        <SignInButton mode="modal">
          <button
            type="button"
            className="mt-4 rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
          >
            Sign in
          </button>
        </SignInButton>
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
    return <p className="text-zinc-600">Loading profile...</p>;
  }

  if (me === null) {
    return <p className="text-zinc-600">Syncing your profile...</p>;
  }

  const isAdmin = me.role === "admin";
  const activeTab = isAdmin ? tab : "overview";

  return (
    <div className="flex w-full flex-col gap-8">
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="flex items-center gap-1 border-b border-zinc-200"
      >
        <DashboardTab
          label="Overview"
          active={activeTab === "overview"}
          onClick={() => setTab("overview")}
        />
        {isAdmin ? (
          <DashboardTab
            label="Admin"
            active={activeTab === "admin"}
            onClick={() => setTab("admin")}
          />
        ) : null}
      </div>

      {activeTab === "admin" ? (
        <AdminPanel />
      ) : (
        <div className="flex w-full flex-col gap-10">
          <div className="w-full max-w-xl rounded-xl border border-zinc-200 p-6">
            <p className="text-sm font-medium">Current role</p>
            <p className="mt-1 text-2xl font-semibold capitalize">{me.role}</p>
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
  );
}

function DashboardTab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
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
  const listings = useQuery(api.tools.myListings, {});

  return (
    <>
      <CreateToolForm />

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">My listings</h2>

        {listings === undefined ? (
          <p className="mt-4 text-sm text-zinc-500">Loading listings...</p>
        ) : listings.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-zinc-300 p-8 text-sm text-zinc-500">
            You have not listed any tools yet.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {listings.map((tool) => (
              <ToolRow key={tool._id} tool={tool} userId={userId} />
            ))}
          </ul>
        )}
      </section>
    </>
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
    <section className="w-full max-w-2xl rounded-xl border border-zinc-200 p-6">
      <h2 className="text-2xl font-semibold tracking-tight">List a tool</h2>
      <p className="mt-1 text-sm text-zinc-600">
        New listings start as available.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Name
            <input
              required
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            Category
            <input
              required
              maxLength={60}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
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

        <label className="flex flex-col gap-1 text-sm font-medium">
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

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={saving}
          className="w-fit rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
        >
          {saving ? "Adding..." : "Add tool"}
        </button>
      </form>
    </section>
  );
}

function ToolRow({ tool, userId }: { tool: Doc<"tools">; userId: Id<"users"> }) {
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
      <li className="rounded-xl border border-zinc-300 p-5">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Name
              <input
                required
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Category
              <input
                required
                maxLength={60}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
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

          <label className="flex flex-col gap-1 text-sm font-medium">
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

          <label className="flex flex-col gap-1 text-sm font-medium sm:w-52">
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

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="rounded-xl border border-zinc-200 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-medium">{tool.name}</h3>
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-700">
              {tool.status}
            </span>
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
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-50"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-full border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>

      <p className="mt-3 text-sm leading-6 text-zinc-600">{tool.description}</p>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </li>
  );
}
