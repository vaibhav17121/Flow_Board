import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

export function ComingSoon({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex h-full flex-1 items-center justify-center p-10">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-sm text-center"
      >
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300">
          <Icon className="size-6" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="mt-1.5 text-[14px] text-muted-foreground">{description}</p>
      </motion.div>
    </div>
  );
}
