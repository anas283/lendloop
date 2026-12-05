export const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink shadow-[inset_0_1px_1px_rgba(20,33,27,0.03)] outline-none transition placeholder:text-muted hover:border-[#d5cdbb] focus:border-forest focus:ring-4 focus:ring-forest/10 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted";

export const labelClass =
  "flex flex-col gap-1.5 text-sm font-medium text-ink-soft";

export const hintClass = "text-xs leading-5 text-muted";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0";

export const primaryButtonClass = `${buttonBase} bg-forest px-4 py-2.5 text-sm text-cream shadow-[0_12px_26px_-16px_rgba(8,47,36,0.9)] hover:-translate-y-px hover:bg-forest-deep active:translate-y-0`;

export const limeButtonClass = `${buttonBase} bg-lime px-4 py-2.5 text-sm font-semibold text-forest-deep shadow-[0_14px_30px_-16px_rgba(220,242,122,0.9)] hover:-translate-y-px hover:bg-[#e6f79a] active:translate-y-0`;

export const secondaryButtonClass = `${buttonBase} border border-line bg-surface px-4 py-2.5 text-sm text-ink hover:-translate-y-px hover:border-forest/30 hover:bg-parchment active:translate-y-0`;

export const ghostButtonClass = `${buttonBase} px-3 py-2 text-sm text-ink-soft hover:bg-canvas hover:text-ink`;

export const dangerButtonClass = `${buttonBase} border border-[#e9c8bc] bg-surface px-4 py-2.5 text-sm text-[#a8402a] hover:-translate-y-px hover:bg-clay-soft active:translate-y-0`;
