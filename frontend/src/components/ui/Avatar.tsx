import { cn, avatarColorClass, getInitials } from "@/lib/utils";

const SIZE_CLASSES: Record<"xs" | "sm" | "md" | "lg", string> = {
  xs: "size-5 text-[9px]",
  sm: "size-7 text-[11px]",
  md: "size-9 text-[13px]",
  lg: "size-12 text-[16px]",
};

export function Avatar({
  name,
  color,
  imageUrl,
  size = "md",
  className,
  ring = false,
}: {
  name: string;
  color?: string | null;
  imageUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  ring?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white select-none",
        SIZE_CLASSES[size],
        avatarColorClass(color),
        ring && "ring-2 ring-surface",
        className,
      )}
      title={name}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={name} className="size-full rounded-full object-cover" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}

export function AvatarStack({
  people,
  max = 4,
  size = "sm",
}: {
  people: { id: string; name: string; avatar_color?: string | null; avatar_url?: string | null }[];
  max?: number;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const shown = people.slice(0, max);
  const remaining = people.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((p) => (
        <Avatar key={p.id} name={p.name} color={p.avatar_color} imageUrl={p.avatar_url} size={size} ring />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            "relative inline-flex shrink-0 items-center justify-center rounded-full bg-surface-secondary font-semibold text-muted-foreground ring-2 ring-surface select-none",
            SIZE_CLASSES[size],
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
