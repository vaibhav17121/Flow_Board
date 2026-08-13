export const LABEL_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  violet: { bg: "bg-primary-100 dark:bg-primary-900", text: "text-primary-700 dark:text-primary-200", dot: "bg-[#8B78FD]" },
  sky: { bg: "bg-sky-100 dark:bg-sky-950", text: "text-sky-700 dark:text-sky-300", dot: "bg-[#3FA9F5]" },
  emerald: { bg: "bg-emerald-100 dark:bg-emerald-950", text: "text-emerald-700 dark:text-emerald-300", dot: "bg-[#22C58B]" },
  amber: { bg: "bg-amber-100 dark:bg-amber-950", text: "text-amber-700 dark:text-amber-300", dot: "bg-[#F0AB26]" },
  rose: { bg: "bg-rose-100 dark:bg-rose-950", text: "text-rose-700 dark:text-rose-300", dot: "bg-[#F2496B]" },
  fuchsia: { bg: "bg-fuchsia-100 dark:bg-fuchsia-950", text: "text-fuchsia-700 dark:text-fuchsia-300", dot: "bg-[#DD5FD6]" },
  teal: { bg: "bg-teal-100 dark:bg-teal-950", text: "text-teal-700 dark:text-teal-300", dot: "bg-[#2BB7AC]" },
  slate: { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-700 dark:text-slate-300", dot: "bg-[#7C8798]" },
};

export function labelColorClasses(color: string) {
  return LABEL_COLORS[color] ?? LABEL_COLORS.slate!;
}

export const PRIORITY_META: Record<string, { label: string; color: string; dot: string }> = {
  low: { label: "Low", color: "text-[#0ca30c]", dot: "bg-[#0ca30c]" },
  medium: { label: "Medium", color: "text-[#c98500]", dot: "bg-[#fab219]" },
  high: { label: "High", color: "text-[#c1552f]", dot: "bg-[#ec835a]" },
  critical: { label: "Critical", color: "text-[#d03b3b]", dot: "bg-[#d03b3b]" },
};
