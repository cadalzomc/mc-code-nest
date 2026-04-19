import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { Code, Star } from "lucide-react";
import { FolderSection } from "./folder/section";
import { TagSection } from "./tag/section";

export const Sidebar = () => {
  const favoritesOnly = useSnippetStore((s) => s.favoritesOnly);
  const toggleFavoritesOnly = useSnippetStore((s) => s.toggleFavoritesOnly);

  return (
    <aside className="h-full w-full border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col">
      <div className="px-3 py-3 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-primary/15 grid place-items-center">
            <Code className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="text-sm font-semibold tracking-tight">Snippets</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-1 py-2">
        <button
          type="button"
          onClick={toggleFavoritesOnly}
          className={`w-full text-left px-2 py-1 rounded text-xs flex items-center gap-2 transition-colors ${
            favoritesOnly
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground hover:bg-sidebar-accent/40"
          }`}
        >
          <Star
            fill={favoritesOnly ? "currentColor" : "none"}
            className="h-3.5 w-3.5"
          />
          Favorites
          <kbd className="ml-auto text-[9px] text-muted-foreground font-mono">
            ⌘F
          </kbd>
        </button>

        <FolderSection />
        <TagSection />
      </nav>

      <div className="px-3 py-2 border-t border-sidebar-border text-[10px] text-muted-foreground font-mono flex items-center justify-between">
        <span>⌘B collapse</span>
        <span>⌘N new</span>
      </div>
    </aside>
  );
};
