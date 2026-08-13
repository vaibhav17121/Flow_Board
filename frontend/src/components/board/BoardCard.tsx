import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { motion } from "framer-motion";
import type { Board } from "@/types";
import { boardBackgroundStyle } from "@/lib/boardBackground";
import { useToggleStar } from "@/hooks/useBoardMutations";
import { cn } from "@/lib/utils";

export function BoardCard({ board, workspaceId }: { board: Board; workspaceId: string }) {
  const toggleStar = useToggleStar(workspaceId);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Link
        to={`/boards/${board.id}`}
        className="group relative block h-32 overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]"
        style={{ backgroundImage: boardBackgroundStyle(board.background) }}
      >
        <div className="absolute inset-0 bg-black/10 opacity-0 transition-opacity group-hover:opacity-100" />
        <div className="flex h-full flex-col justify-between p-4 text-white">
          <div className="flex items-start justify-between">
            <p className="line-clamp-2 text-[14.5px] font-semibold leading-snug">{board.name}</p>
            <button
              onClick={(e) => {
                e.preventDefault();
                toggleStar.mutate(board.id);
              }}
              className={cn(
                "shrink-0 rounded-[var(--radius-sm)] p-1 opacity-0 transition-opacity group-hover:opacity-100",
                board.is_starred && "opacity-100",
              )}
            >
              <Star className={cn("size-4 text-white", board.is_starred && "fill-white")} />
            </button>
          </div>
          <div className="flex items-center gap-3 text-[11.5px] text-white/85">
            <span>{board.card_count} cards</span>
            <span>{board.member_count} members</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
