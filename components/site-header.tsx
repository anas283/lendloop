"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated } from "convex/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LoopMark } from "@/components/ui/icons";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="LendLoop home"
          className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lime shadow-[0_10px_20px_-12px_rgba(8,47,36,0.9)] transition-transform duration-300 group-hover:-rotate-6">
            <LoopMark className="h-5 w-5" />
          </span>
          <span className="hidden font-display text-xl font-semibold tracking-tight text-ink sm:inline">
            LendLoop
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="flex items-center gap-0.5 text-sm sm:gap-1"
        >
          <HeaderLink href="/#catalog" active={pathname === "/"}>
            Browse
          </HeaderLink>
          <HeaderLink
            href="/#how-it-works"
            active={false}
            className="max-sm:hidden"
          >
            How it works
          </HeaderLink>
          <HeaderLink
            href="/dashboard"
            active={pathname.startsWith("/dashboard")}
          >
            Dashboard
          </HeaderLink>
        </nav>

        <div className="flex items-center gap-2.5">
          <Unauthenticated>
            <SignInButton mode="modal">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-full bg-forest px-4 py-2 text-sm font-medium text-cream shadow-[0_12px_24px_-16px_rgba(8,47,36,0.9)] transition hover:bg-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2"
              >
                Sign in
              </button>
            </SignInButton>
          </Unauthenticated>
          <Authenticated>
            <UserButton />
          </Authenticated>
        </div>
      </div>
    </header>
  );
}

function HeaderLink({
  href,
  active,
  children,
  className = "",
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center rounded-full px-3 py-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 ${
        active
          ? "bg-forest-soft text-forest"
          : "text-ink-soft hover:bg-canvas hover:text-ink"
      } ${className}`}
    >
      {children}
    </Link>
  );
}
