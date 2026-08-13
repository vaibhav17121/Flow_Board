import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-7", className)} aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8B78FD" />
          <stop offset="1" stopColor="#5A3FE0" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#logo-g)" />
      <rect x="15" y="16" width="10" height="32" rx="4" fill="white" fillOpacity="0.95" />
      <rect x="29" y="16" width="10" height="20" rx="4" fill="white" fillOpacity="0.75" />
      <rect x="43" y="16" width="10" height="26" rx="4" fill="white" fillOpacity="0.55" />
    </svg>
  );
}

export function Logo({ className, textClassName }: { className?: string; textClassName?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <LogoMark />
      <span className={cn("text-[17px] font-semibold tracking-tight text-foreground", textClassName)}>
        Flowboard
      </span>
    </div>
  );
}
