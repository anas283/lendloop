"use client";

import { useMutation } from "convex/react";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const inputClass =
  "w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500";

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(date: string, days: number) {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function RequestBorrowModal({
  toolId,
  toolName,
  onClose,
}: {
  toolId: Id<"tools">;
  toolName: string;
  onClose: () => void;
}) {
  const requestBorrow = useMutation(api.requests.requestBorrow);
  const today = todayUtc();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(addDays(today, 1));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (startDate >= endDate) {
      setError("The end date must be after the start date.");
      return;
    }

    setSaving(true);

    try {
      await requestBorrow({ toolId, startDate, endDate });
      setSent(true);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not send request",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close request dialog"
        onClick={onClose}
        className="absolute inset-0 bg-zinc-950/40"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-dialog-title"
        className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="request-dialog-title"
              className="text-xl font-semibold tracking-tight"
            >
              Request to borrow
            </h2>
            <p className="mt-1 text-sm text-zinc-600">{toolName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-300 px-3 py-1 text-sm font-medium transition-colors hover:bg-zinc-50"
          >
            Close
          </button>
        </div>

        {sent ? (
          <div className="mt-6 flex flex-col gap-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <p className="font-medium">Request sent</p>
              <p className="mt-1">
                {formatDate(startDate)} to {formatDate(endDate)}
              </p>
              <p className="mt-1">
                The owner will review it. You can follow the status in your
                dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-fit rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm font-medium">
                Start date
                <input
                  required
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(event) => {
                    const value = event.target.value;
                    setStartDate(value);
                    if (value && value >= endDate) {
                      setEndDate(addDays(value, 1));
                    }
                  }}
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-1 text-sm font-medium">
                End date
                <input
                  required
                  type="date"
                  min={startDate ? addDays(startDate, 1) : today}
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            <p className="text-xs text-zinc-500">
              Dates are inclusive. Overlapping pending or approved requests are
              not allowed.
            </p>

            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
              >
                {saving ? "Sending..." : "Send request"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
