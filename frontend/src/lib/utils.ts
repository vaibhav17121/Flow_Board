import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names, letting later Tailwind classes win over earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

const AVATAR_BG: Record<string, string> = {
  violet: "bg-[#8B78FD]",
  sky: "bg-[#3FA9F5]",
  emerald: "bg-[#22C58B]",
  amber: "bg-[#F0AB26]",
  rose: "bg-[#F2496B]",
  indigo: "bg-[#6D59F5]",
  teal: "bg-[#2BB7AC]",
  fuchsia: "bg-[#DD5FD6]",
};

export function avatarColorClass(color: string | undefined | null): string {
  return AVATAR_BG[color ?? "violet"] ?? AVATAR_BG.violet!;
}
