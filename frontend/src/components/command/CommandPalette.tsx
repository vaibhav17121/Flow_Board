import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Calendar,
  FileText,
  Inbox,
  Kanban,
  LayoutGrid,
  ListChecks,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Users,
} from "lucide-react";
import { useUIStore } from "@/stores/uiStore";
import { useThemeStore } from "@/stores/themeStore";
import { useSearch } from "@/hooks/useSearch";
import { Avatar } from "@/components/ui/Avatar";
import "./command-palette.css";

const NAV_COMMANDS = [
  { label: "Go to Home", to: "/dashboard", icon: LayoutGrid },
  { label: "Go to My Tasks", to: "/my-tasks", icon: ListChecks },
  { label: "Go to Inbox", to: "/inbox", icon: Inbox },
  { label: "Go to Boards", to: "/boards", icon: Kanban },
  { label: "Go to Calendar", to: "/calendar", icon: Calendar },
  { label: "Go to Timeline", to: "/timeline", icon: BarChart3 },
  { label: "Go to Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Go to Members", to: "/members", icon: Users },
  { label: "Go to Settings", to: "/settings", icon: Settings },
];

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setCreateBoardOpen } = useUIStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const results = useSearch(query);

  useEffect(() => {
    if (!commandPaletteOpen) setQuery("");
  }, [commandPaletteOpen]);

  const go = (to: string) => {
    navigate(to);
    setCommandPaletteOpen(false);
  };

  const showSearchResults = query.trim().length >= 2;
  const data = results.data;

  return (
    <>
      <Command.Dialog
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        label="Command menu"
        className="command-palette"
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 text-muted-foreground" />
          <Command.Input
            value={query}
            onValueChange={setQuery}
            placeholder="Search boards, cards, people… or type a command"
            className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground outline-none"
          />
          <kbd className="rounded-[var(--radius-sm)] border border-border bg-surface-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground">
            Esc
          </kbd>
        </div>
        <Command.List className="max-h-[420px] overflow-y-auto p-2">
          <Command.Empty className="py-8 text-center text-[13px] text-muted-foreground">No results found.</Command.Empty>

          {showSearchResults && data && (
            <>
              {data.boards.length > 0 && (
                <Command.Group heading="Boards">
                  {data.boards.map((b) => (
                    <Command.Item key={b.id} onSelect={() => go(`/boards/${b.id}`)} value={`board-${b.name}-${b.id}`}>
                      <Kanban className="size-4 text-muted-foreground" />
                      <span>{b.name}</span>
                      <span className="ml-auto text-[11.5px] text-muted-foreground">{b.workspace_name}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
              {data.cards.length > 0 && (
                <Command.Group heading="Cards">
                  {data.cards.map((c) => (
                    <Command.Item key={c.id} onSelect={() => go(`/boards/${c.board_id}?card=${c.id}`)} value={`card-${c.title}-${c.id}`}>
                      <FileText className="size-4 text-muted-foreground" />
                      <span>{c.title}</span>
                      <span className="ml-auto text-[11.5px] text-muted-foreground">{c.board_name} · {c.list_name}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
              {data.members.length > 0 && (
                <Command.Group heading="Members">
                  {data.members.map((m) => (
                    <Command.Item key={m.id} onSelect={() => go("/members")} value={`member-${m.name}-${m.id}`}>
                      <Avatar name={m.name} color={m.avatar_color} size="xs" />
                      <span>{m.name}</span>
                      <span className="ml-auto text-[11.5px] text-muted-foreground">{m.email}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
              {data.comments.length > 0 && (
                <Command.Group heading="Comments">
                  {data.comments.map((c) => (
                    <Command.Item key={c.id} onSelect={() => go(`/boards/${c.board_id}?card=${c.card_id}`)} value={`comment-${c.body}-${c.id}`}>
                      <MessageSquare className="size-4 text-muted-foreground" />
                      <span className="truncate">{c.body}</span>
                      <span className="ml-auto shrink-0 text-[11.5px] text-muted-foreground">{c.card_title}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </>
          )}

          {!showSearchResults && (
            <>
              <Command.Group heading="Actions">
                <Command.Item
                  onSelect={() => {
                    setCommandPaletteOpen(false);
                    setCreateBoardOpen(true);
                  }}
                  value="create board"
                >
                  <Plus className="size-4 text-muted-foreground" />
                  Create board
                </Command.Item>
                <Command.Item onSelect={toggleTheme} value="toggle theme dark light">
                  {theme === "dark" ? <Sun className="size-4 text-muted-foreground" /> : <Moon className="size-4 text-muted-foreground" />}
                  Switch to {theme === "dark" ? "light" : "dark"} mode
                </Command.Item>
              </Command.Group>
              <Command.Group heading="Navigate">
                {NAV_COMMANDS.map((item) => (
                  <Command.Item key={item.to} onSelect={() => go(item.to)} value={item.label}>
                    <item.icon className="size-4 text-muted-foreground" />
                    {item.label}
                  </Command.Item>
                ))}
              </Command.Group>
            </>
          )}
        </Command.List>
      </Command.Dialog>
    </>
  );
}
