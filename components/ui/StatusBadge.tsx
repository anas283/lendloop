type StatusTone = {
  badge: string;
  dot: string;
};

const STATUS_STYLES: Record<string, StatusTone> = {
  available: {
    badge:
      "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
    dot: "bg-emerald-500",
  },
  lent: {
    badge: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
    dot: "bg-sky-500",
  },
  unavailable: {
    badge: "bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-500/20",
    dot: "bg-zinc-400",
  },
  pending: {
    badge: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
    dot: "bg-amber-500",
  },
  approved: {
    badge:
      "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
    dot: "bg-emerald-500",
  },
  declined: {
    badge: "bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-500/20",
    dot: "bg-zinc-400",
  },
  returned: {
    badge: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
    dot: "bg-sky-500",
  },
};

const FALLBACK: StatusTone = {
  badge: "bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-500/20",
  dot: "bg-zinc-400",
};

/** Consistent status pill for tool and request states. */
export function StatusBadge({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  const tone = STATUS_STYLES[status] ?? FALLBACK;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tone.badge} ${className}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {status}
    </span>
  );
}
