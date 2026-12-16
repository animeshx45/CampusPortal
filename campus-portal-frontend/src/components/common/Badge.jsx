const TONE_MAP = {
  neutral:
    'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-white/[0.07] dark:text-zinc-300 dark:border-white/10',
  teal:
    'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-white/[0.08] dark:text-zinc-200 dark:border-white/15',
  blue:
    'bg-zinc-100 text-zinc-900 border-zinc-200 dark:bg-white/[0.08] dark:text-white dark:border-white/15',
  green:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  amber:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  red:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
        TONE_MAP[tone] || TONE_MAP.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
