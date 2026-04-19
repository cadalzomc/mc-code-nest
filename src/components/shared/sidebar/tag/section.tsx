import { useMemo } from "react";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";

export const TagSection = () => {
  const snippets = useSnippetStore((s) => s.snippets);
  const activeTags = useSnippetStore((s) => s.activeTags);
  const toggleTag = useSnippetStore((s) => s.toggleTag);
  const clearTags = useSnippetStore((s) => s.clearTags);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    snippets.forEach((s) => s.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [snippets]);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2 pt-3 pb-1">
        <h3 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
          Tags
        </h3>
        {activeTags.length > 0 && (
          <button
            type="button"
            onClick={clearTags}
            className="text-[10px] text-muted-foreground hover:text-foreground"
          >
            clear
          </button>
        )}
      </div>
      {tags.length === 0 && <p className="px-2 text-[11px] text-muted-foreground">No tags yet</p>}
      <div className="flex flex-wrap gap-1 px-2">
        {tags.map(([tag, count]) => {
          const active = activeTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={`text-[10px] font-mono rounded px-1.5 py-0.5 border transition-colors ${
                active
                  ? "bg-primary/15 border-primary/40 text-primary"
                  : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              #{tag}
              <span className="ml-1 opacity-50">{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
