import { useMemo } from "react";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { SnippetCard } from "./snippet-card";

export const SnippetList = () => {
  const snippets = useSnippetStore((s) => s.snippets);
  const selectedSnippetId = useSnippetStore((s) => s.selectedSnippetId);
  const selectedFolderId = useSnippetStore((s) => s.selectedFolderId);
  const searchQuery = useSnippetStore((s) => s.searchQuery);
  const activeTags = useSnippetStore((s) => s.activeTags);
  const favoritesOnly = useSnippetStore((s) => s.favoritesOnly);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snippets.filter((s) => {
      if (favoritesOnly && !s.is_favorite) return false;
      if (selectedFolderId && s.folder_id !== selectedFolderId) return false;
      if (activeTags.length > 0 && !activeTags.every((t) => s.tags.includes(t))) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q)) ||
        s.code.toLowerCase().includes(q)
      );
    });
  }, [snippets, searchQuery, activeTags, favoritesOnly, selectedFolderId]);

  return (
    <div className="h-full w-full border-r border-border flex flex-col bg-background">
      <div className="px-3 py-2 border-b border-border flex items-center justify-between">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {favoritesOnly ? "Favorites" : "Snippets"}
        </h2>
        <span className="text-[10px] text-muted-foreground font-mono">{filtered.length}</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            {snippets.length === 0
              ? "No snippets yet. Press ⌘N to create one."
              : "No snippets match your filters."}
          </div>
        ) : (
          filtered.map((s) => (
            <SnippetCard key={s.id} snippet={s} active={s.id === selectedSnippetId} />
          ))
        )}
      </div>
    </div>
  );
};
