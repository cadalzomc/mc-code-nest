import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "./code-block";

interface IProps {
  onEdit: () => void;
}

export const SnippetDetail = ({ onEdit }: IProps) => {
  const selectedId = useSnippetStore((s) => s.selectedSnippetId);
  const snippet = useSnippetStore((s) => s.snippets.find((x) => x.id === selectedId) ?? null);
  const folders = useSnippetStore((s) => s.folders);
  const deleteSnippet = useSnippetStore((s) => s.deleteSnippet);
  const incrementCopyCount = useSnippetStore((s) => s.incrementCopyCount);
  const toggleFavorite = useSnippetStore((s) => s.toggleFavorite);
  const showCopyCount = useSnippetStore((s) => s.showCopyCount);

  if (!snippet) {
    return (
      <div className="h-full w-full grid place-items-center text-sm text-muted-foreground bg-muted/20">
        <div className="text-center space-y-1">
          <div className="text-3xl opacity-30">⌘</div>
          <p>Select a snippet to view it</p>
          <p className="text-[11px]">⌘N to create · ⌘K to search</p>
        </div>
      </div>
    );
  }

  const folder = folders.find((f) => f.id === snippet.folder_id);

  return (
    <div className="h-full w-full flex flex-col bg-background overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => void toggleFavorite(snippet.id)}
            className={`mt-1 transition-colors ${
              snippet.is_favorite
                ? "text-primary"
                : "text-muted-foreground/50 hover:text-foreground"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill={snippet.is_favorite ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold truncate">{snippet.title}</h1>
            {snippet.description && (
              <p className="text-sm text-muted-foreground mt-1">{snippet.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground font-mono">
              {folder && (
                <span className="flex items-center gap-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-3 w-3"
                  >
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                  </svg>
                  {folder.name}
                </span>
              )}
              {showCopyCount && <span>copied {snippet.copy_count}×</span>}
              <span>{new Date(snippet.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button size="sm" variant="outline" onClick={onEdit} className="h-7 text-xs">
              Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (confirm("Delete this snippet?")) void deleteSnippet(snippet.id);
              }}
              className="h-7 text-xs hover:text-destructive"
            >
              Delete
            </Button>
          </div>
        </div>
        {snippet.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {snippet.tags.map((t) => (
              <span
                key={t}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4 bg-muted/30">
        <CodeBlock
          code={snippet.code}
          language="ts"
          onCopy={() => void incrementCopyCount(snippet.id)}
        />
      </div>
    </div>
  );
};
