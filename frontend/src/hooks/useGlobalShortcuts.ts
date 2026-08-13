import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useUIStore } from "@/stores/uiStore";

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || el.isContentEditable || tag === "select";
}

/** Wires the app-wide keyboard shortcuts (Ctrl/Cmd+K, /, B, N, ?) to their UI actions. */
export function useGlobalShortcuts() {
  const { setCommandPaletteOpen, setCreateBoardOpen, setShortcutsHelpOpen } = useUIStore();
  const location = useLocation();

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      if (isTypingTarget(e.target)) return;

      if (e.key === "/") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      } else if (e.key === "?" ) {
        e.preventDefault();
        setShortcutsHelpOpen(true);
      } else if (e.key.toLowerCase() === "b" && !e.shiftKey) {
        e.preventDefault();
        setCreateBoardOpen(true);
      } else if (e.key.toLowerCase() === "n" && !e.shiftKey && location.pathname.startsWith("/boards/")) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("flowboard:shortcut-new-card"));
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [location.pathname, setCommandPaletteOpen, setCreateBoardOpen, setShortcutsHelpOpen]);
}
