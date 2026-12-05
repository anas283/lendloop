import type { ReactNode } from "react";

/** Inline loading feedback announced politely to assistive tech. */
export function LoadingState({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={`mt-4 flex items-center gap-2 text-sm text-zinc-500 ${className}`}
    >
      <span
        aria-hidden
        className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600"
      />
      Loading {label}…
    </p>
  );
}

/** Neutral placeholder for an empty collection. */
export function EmptyState({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mt-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/40 p-6 text-sm text-zinc-500 ${className}`}
    >
      {children}
    </div>
  );
}

/** Error feedback with an alert role so it is announced immediately. */
export function Alert({
  children,
  toned = "error",
  className = "",
}: {
  children: ReactNode;
  toned?: "error" | "success";
  className?: string;
}) {
  const tones = {
    error: "border-red-200 bg-red-50 text-red-700",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  } as const;

  return (
    <p
      role={toned === "error" ? "alert" : "status"}
      className={`rounded-lg border p-3 text-sm ${tones[toned]} ${className}`}
    >
      {children}
    </p>
  );
}
