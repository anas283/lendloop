import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight hover:opacity-80"
        >
          LendLoop
        </Link>
      </div>
    </header>
  );
}
