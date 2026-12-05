import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function LoopMark(props: IconProps) {
  return (
    <Svg strokeWidth={2} {...props}>
      <path d="M20.2 8.6A8.5 8.5 0 1 0 21 13" />
      <path d="M21 4.2v4.6h-4.6" />
      <circle cx="12" cy="12" r="2.1" strokeWidth={2.2} />
    </Svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </Svg>
  );
}

export function ArrowLeftRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 7h15" />
      <path d="m15 4 3 3-3 3" />
      <path d="M21 17H6" />
      <path d="m9 20-3-3 3-3" />
    </Svg>
  );
}

export function Search(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </Svg>
  );
}

export function CalendarDays(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
    </Svg>
  );
}

export function Check(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 6.5" />
    </Svg>
  );
}

export function CheckCircle(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.2 2.7 2.7 5.4-5.8" />
    </Svg>
  );
}

export function Sparkles(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5l1.6 4.2 4.2 1.6-4.2 1.6L12 15.1l-1.6-4.2L6.2 9.3l4.2-1.6L12 3.5Z" />
      <path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
      <path d="M5 15.5l.6 1.5 1.5.6-1.5.6L5 19.7l-.6-1.5L2.9 17.6l1.5-.6L5 15.5Z" />
    </Svg>
  );
}

export function ShieldCheck(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3l7 2.6v5.2c0 4.3-2.9 7.6-7 9.2-4.1-1.6-7-4.9-7-9.2V5.6L12 3Z" />
      <path d="m9 12 2 2 4-4.2" />
    </Svg>
  );
}

export function Package(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.2 20 7.5v9L12 20.8 4 16.5v-9L12 3.2Z" />
      <path d="m4.4 7.7 7.6 4.2 7.6-4.2M12 20.6v-8.7" />
      <path d="m8 5.4 8 4.4" />
    </Svg>
  );
}

export function Wrench(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14.5 6.5a4.5 4.5 0 0 0-5.7 5.7L4 17l3 3 4.8-4.8a4.5 4.5 0 0 0 5.7-5.7l-2.9 2.9-2.9-.8-.8-2.9 2.6-2.2Z" />
    </Svg>
  );
}

export function Users(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <path d="M16 5.3a3.2 3.2 0 0 1 0 5.9M17.5 14.8c2 .5 3.5 2.3 3.5 4.7" />
    </Svg>
  );
}

export function LayoutGrid(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </Svg>
  );
}

export function SlidersHorizontal(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </Svg>
  );
}

export function Plus(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function Pencil(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m14.5 5.5 3 3" />
    </Svg>
  );
}

export function Trash(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7h16M9.5 7V5.4c0-.8.6-1.4 1.4-1.4h2.2c.8 0 1.4.6 1.4 1.4V7" />
      <path d="M6.5 7l.8 12c.1 1 .9 1.8 1.9 1.8h5.6c1 0 1.8-.8 1.9-1.8l.8-12" />
      <path d="M10.5 11v6M13.5 11v6" />
    </Svg>
  );
}

export function X(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function Clock(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

export function Repeat(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 9a5 5 0 0 1 5-5h9" />
      <path d="m15 1.5 3 2.5-3 2.5" />
      <path d="M20 15a5 5 0 0 1-5 5H6" />
      <path d="m9 22.5-3-2.5 3-2.5" />
    </Svg>
  );
}

export function HeartHandshake(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 8.4 10.7 7A3 3 0 0 0 6.4 11.3l5.6 5.6 5.6-5.6A3 3 0 0 0 13.3 7L12 8.4Z" />
      <path d="M4 14l-1 1M20 14l1 1M7 19l-1 1M17 19l1 1" />
    </Svg>
  );
}

export function Inbox(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 13.5 6.5 5h11L20 13.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5.5Z" />
      <path d="M4 13.5h4l1.2 2h5.6l1.2-2h4" />
    </Svg>
  );
}

export function Send(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8 21 3Z" />
    </Svg>
  );
}

export function AlertTriangle(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4 2.9 20h18.2L12 4Z" />
      <path d="M12 9.5v4.3M12 17h.01" />
    </Svg>
  );
}

export function Lock(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="10" width="14" height="10.5" rx="2.5" />
      <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" />
      <path d="M12 14v3" />
    </Svg>
  );
}

export function ClipboardList(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="4.5" width="14" height="16.5" rx="2.5" />
      <path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h3.5" />
    </Svg>
  );
}

export function UserRound(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" />
    </Svg>
  );
}

export function Leaf(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 4C10 4 4.5 8 4.5 14.5c0 2.6 1.4 4.6 3.5 5.5 5.5.4 10-3.4 12-16Z" />
      <path d="M4.5 20.5c2-6 6-9.5 11-11.5" />
    </Svg>
  );
}

export function Compass(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </Svg>
  );
}
