export const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/20 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-500";

export const labelClass =
  "flex flex-col gap-1.5 text-sm font-medium text-zinc-800";

export const hintClass = "text-xs leading-5 text-zinc-500";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export const primaryButtonClass = `${buttonBase} bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-700`;

export const secondaryButtonClass = `${buttonBase} border border-zinc-300 bg-white px-4 py-2 text-sm text-zinc-900 hover:bg-zinc-50`;

export const dangerButtonClass = `${buttonBase} border border-red-200 bg-white px-4 py-2 text-sm text-red-700 hover:bg-red-50`;
