import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import type { ISnippet } from "@/lib/models/snippet";

interface IProps {
  snippet: ISnippet;
  active: boolean;
}

export const SnippetCard = ({ snippet, active }: IProps) => {
  const selectSnippet = useSnippetStore((s) => s.selectSnippet);
  const toggleFavorite = useSnippetStore((s) => s.toggleFavorite);

  return (
    <div
      onClick={() => selectSnippet(snippet.id)}
      className={`group cursor-pointer border-l-2 px-3 py-2.5 transition-colors ${
        active ? "bg-accent/40 border-l-primary" : "border-l-transparent hover:bg-muted/50"
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void toggleFavorite(snippet.id);
          }}
          className={`mt-0.5 shrink-0 transition-colors ${
            snippet.is_favorite
              ? "text-primary"
              : "text-muted-foreground/40 hover:text-muted-foreground"
          }`}
          aria-label={snippet.is_favorite ? "Unfavorite" : "Favorite"}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={snippet.is_favorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            className="h-3.5 w-3.5"
          >
            <path d="m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium truncate">{snippet.title}</h3>
          </div>
          {snippet.description && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">{snippet.description}</p>
          )}
          {snippet.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {snippet.tags.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="text-[10px] font-mono text-muted-foreground bg-muted/60 px-1 rounded"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
