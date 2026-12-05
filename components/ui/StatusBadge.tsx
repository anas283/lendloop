type StatusTone = {
  badge: string;
  dot: string;
};

const STATUS_STYLES: Record<string, StatusTone> = {
  available: {
    badge:
      "bg-[#e6f2e8] text-[#17663f] ring-1 ring-inset ring-[#17663f]/15",
    dot: "bg-[#2f9e66]",
  },
  lent: {
    badge: "bg-[#e6eefb] text-[#245a9e] ring-1 ring-inset ring-[#245a9e]/15",
    dot: "bg-[#4b8bdd]",
  },
  unavailable: {
    badge:
      "bg-[#f0ede4] text-[#6b6350] ring-1 ring-inset ring-[#6b6350]/15",
    dot: "bg-[#9a927e]",
  },
  pending: {
    badge:
      "bg-[#fbf0d6] text-[#8a5a12] ring-1 ring-inset ring-[#8a5a12]/15",
    dot: "bg-[#d69b34]",
  },
  approved: {
    badge:
      "bg-[#e6f2e8] text-[#17663f] ring-1 ring-inset ring-[#17663f]/15",
    dot: "bg-[#2f9e66]",
  },
  declined: {
    badge:
      "bg-[#f4e9e5] text-[#8a4a38] ring-1 ring-inset ring-[#8a4a38]/15",
    dot: "bg-[#b86a52]",
  },
  returned: {
    badge: "bg-[#e6eefb] text-[#245a9e] ring-1 ring-inset ring-[#245a9e]/15",
    dot: "bg-[#4b8bdd]",
  },
};

const FALLBACK: StatusTone = {
  badge: "bg-[#f0ede4] text-[#6b6350] ring-1 ring-inset ring-[#6b6350]/15",
  dot: "bg-[#9a927e]",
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
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold capitalize tracking-wide ${tone.badge} ${className}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {status}
    </span>
  );
}
