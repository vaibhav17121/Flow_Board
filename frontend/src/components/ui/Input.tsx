import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface px-3.5 text-sm text-foreground placeholder:text-muted-foreground shadow-[var(--shadow-soft)] transition-colors outline-none",
          "focus:border-primary focus:ring-2 focus:ring-primary/20",
          invalid && "border-danger-500 focus:border-danger-500 focus:ring-danger-500/20",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
