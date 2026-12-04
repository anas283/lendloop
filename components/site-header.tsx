import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight hover:opacity-80"
        >
          LendLoop
        </Link>
        <nav aria-label="Main" className="text-sm">
          <Link
            href="/dashboard"
            className="text-zinc-600 transition-colors hover:text-zinc-950"
          >
            Dashboard
          </Link>
        </nav>
      </div>
    </header>
  );
}
