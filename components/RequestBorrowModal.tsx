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
import {
  CalendarDays,
  Check,
  Sparkles,
  X,
} from "@/components/ui/icons";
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

function dayCount(startDate: string, endDate: string) {
  if (!startDate || !endDate) return 0;
  const start = Date.parse(`${startDate}T00:00:00.000Z`);
  const end = Date.parse(`${endDate}T00:00:00.000Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86_400_000));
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

  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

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

  const days = dayCount(startDate, endDate);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close request dialog"
        onClick={onClose}
        className="absolute inset-0 bg-forest-deep/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-dialog-title"
        aria-describedby={sent ? undefined : hintId}
        className="animate-pop-in relative max-h-[92vh] w-full overflow-y-auto rounded-t-[1.75rem] border border-line bg-surface p-5 shadow-[0_40px_100px_-30px_rgba(8,47,36,0.55)] sm:max-w-lg sm:rounded-[1.75rem] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-soft text-forest">
              {sent ? (
                <Check className="h-5 w-5" />
              ) : (
                <CalendarDays className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2
                id="request-dialog-title"
                className="font-display text-2xl font-semibold tracking-tight"
              >
                {sent ? "Request sent" : "Request to borrow"}
              </h2>
              <p className="mt-0.5 text-sm text-muted">{toolName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div role="status" className="mt-6 flex flex-col gap-5">
            <div className="flex flex-col items-center rounded-2xl border border-[#cfe4c9] bg-[#edf6e8] px-5 py-7 text-center">
              <span className="animate-pop-in grid h-14 w-14 place-items-center rounded-full bg-forest text-lime shadow-[0_16px_30px_-16px_rgba(8,47,36,0.8)]">
                <Check className="h-7 w-7" />
              </span>
              <p className="mt-4 font-display text-xl font-semibold text-[#255c37]">
                You&apos;re in the loop.
              </p>
              <p className="mt-1 text-sm leading-6 text-[#3d6b4b]">
                The owner will review it. You can follow the status in your
                dashboard.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-[#255c37] ring-1 ring-inset ring-[#cfe4c9]">
                <CalendarDays className="h-4 w-4" />
                {formatDate(startDate)} to {formatDate(endDate)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`w-full ${primaryButtonClass}`}
            >
              Done
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-describedby={error ? errorId : undefined}
            className="mt-6 flex flex-col gap-5"
          >
            <div className="rounded-2xl border border-line bg-parchment/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft">
                  <CalendarDays className="h-4 w-4 text-forest" />
                  {formatDate(startDate)} – {formatDate(endDate)}
                </p>
                <span className="shrink-0 rounded-full bg-forest-soft px-2.5 py-1 text-xs font-semibold text-forest">
                  {days > 0 ? `${days} ${days === 1 ? "day" : "days"}` : "—"}
                </span>
              </div>
            </div>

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

            <p
              id={hintId}
              className="flex items-start gap-2 rounded-xl bg-canvas px-3.5 py-3 text-xs leading-5 text-muted"
            >
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
              Dates are inclusive. Overlapping pending or approved requests are
              not allowed.
            </p>

            {error ? (
              <div id={errorId}>
                <Alert>{error}</Alert>
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onClose}
                className={`w-full sm:w-auto ${secondaryButtonClass}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`w-full sm:ml-auto sm:w-auto ${primaryButtonClass}`}
              >
                {saving ? "Sending…" : "Send request"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
