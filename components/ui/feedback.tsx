import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle, Sparkles } from "@/components/ui/icons";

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
      className={`mt-4 flex items-center gap-2.5 text-sm text-muted ${className}`}
    >
      <span
        aria-hidden
        className="h-4 w-4 animate-spin rounded-full border-2 border-forest/20 border-t-forest"
      />
      Loading {label}…
    </p>
  );
}

/** Neutral placeholder for an empty collection. */
export function EmptyState({
  children,
  icon,
  className = "",
}: {
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mt-4 flex flex-col items-start gap-3.5 rounded-2xl border border-dashed border-[#d8d0bd] bg-parchment/70 p-6 text-sm text-muted ${className}`}
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-soft text-forest">
        {icon ?? <Sparkles className="h-5 w-5" />}
      </span>
      <div className="max-w-prose leading-6">{children}</div>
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
    error: "border-[#eccabf] bg-clay-soft/80 text-[#93351f]",
    success: "border-[#cfe4c9] bg-[#edf6e8] text-[#255c37]",
  } as const;

  const Icon = toned === "error" ? AlertTriangle : CheckCircle;

  return (
    <div
      role={toned === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${tones[toned]} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="leading-6">{children}</span>
    </div>
  );
}
