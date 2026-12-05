"use client";

import { useMutation } from "convex/react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/form";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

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
  const hintId = useId();
  const errorId = useId();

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
        className="absolute inset-0 bg-zinc-950/40 backdrop-blur-[1px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-dialog-title"
        aria-describedby={sent ? undefined : hintId}
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl sm:p-6"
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
            className={secondaryButtonClass}
          >
            Close
          </button>
        </div>

        {sent ? (
          <div className="mt-6 flex flex-col gap-4">
            <Alert toned="success">
              <span className="block font-medium">Request sent</span>
              <span className="mt-1 block">
                {formatDate(startDate)} to {formatDate(endDate)}
              </span>
              <span className="mt-1 block">
                The owner will review it. You can follow the status in your
                dashboard.
              </span>
            </Alert>
            <button
              type="button"
              onClick={onClose}
              className={`w-fit ${primaryButtonClass}`}
            >
              Done
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-describedby={error ? errorId : undefined}
            className="mt-6 flex flex-col gap-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Start date
                <input
                  autoFocus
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

              <label className={labelClass}>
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

            <p id={hintId} className="text-xs leading-5 text-zinc-500">
              Dates are inclusive. Overlapping pending or approved requests are
              not allowed.
            </p>

            {error ? (
              <div id={errorId}>
                <Alert>{error}</Alert>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className={primaryButtonClass}
              >
                {saving ? "Sending…" : "Send request"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className={secondaryButtonClass}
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
