import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ErrorState({
  title = "Something went wrong",
  description = "Please try again in a moment.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center p-10 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-rose-100 text-danger-500 dark:bg-rose-950">
        <AlertTriangle className="size-6" />
      </div>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-1.5 max-w-xs text-[14px] text-muted-foreground">{description}</p>
      {onRetry && (
        <Button className="mt-5" variant="secondary" onClick={onRetry}>
          <RefreshCw className="size-4" />
          Try again
        </Button>
      )}
    </div>
  );
}