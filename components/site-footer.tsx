import Link from "next/link";
import { Leaf, LoopMark } from "@/components/ui/icons";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line/80 bg-parchment/60">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Link
            href="/"
            aria-label="LendLoop home"
            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lime">
              <LoopMark className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">
              LendLoop
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-muted">
            A neighborly place to lend, borrow, and keep good things in use.
            Every return starts the loop again.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-3 py-1 text-xs font-medium text-forest">
            <Leaf className="h-3.5 w-3.5" />
            Community-powered, always free
          </p>
        </div>

        <nav aria-label="Explore" className="text-sm">
          <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-muted">
            Explore
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li>
              <FooterLink href="/#catalog">Available tools</FooterLink>
            </li>
            <li>
              <FooterLink href="/#how-it-works">How it works</FooterLink>
            </li>
            <li>
              <FooterLink href="/#catalog">Browse the library</FooterLink>
            </li>
          </ul>
        </nav>

        <nav aria-label="Account" className="text-sm">
          <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-muted">
            Your account
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li>
              <FooterLink href="/dashboard">Dashboard</FooterLink>
            </li>
            <li>
              <FooterLink href="/dashboard">List a tool</FooterLink>
            </li>
            <li>
              <FooterLink href="/dashboard">Requests &amp; loans</FooterLink>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-line/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:px-6">
          <p>&copy; LendLoop</p>
          <p className="text-muted">Lend, borrow, return. Keep the loop going.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="rounded text-ink-soft transition-colors hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
    >
      {children}
    </Link>
  );
}
