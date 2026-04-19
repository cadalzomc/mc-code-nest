import { useEffect, useRef, useState } from "react";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { folderSchema } from "@/lib/zods/folder";
import { FolderItem } from "./item";

export const FolderSection = () => {
  const folders = useSnippetStore((s) => s.folders);
  const selectedFolderId = useSnippetStore((s) => s.selectedFolderId);
  const selectFolder = useSnippetStore((s) => s.selectFolder);
  const addFolder = useSnippetStore((s) => s.addFolder);

  const [isCreating, setIsCreating] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCreating) inputRef.current?.focus();
  }, [isCreating]);

  const sorted = [...folders].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
  );

  const startCreate = () => {
    if (isCreating) return; // guard: only one input at a time
    setDraft("");
    setIsCreating(true);
  };

  const commitCreate = async () => {
    const trimmed = draft.trim();
    setIsCreating(false);
    setDraft("");
    if (!trimmed) return;
    const parsed = folderSchema.safeParse({ name: trimmed });
    if (!parsed.success) return;
    try {
      await addFolder(parsed.data.name);
    } catch {
      // silent fail; service layer will surface elsewhere
    }
  };

  const cancelCreate = () => {
    setIsCreating(false);
    setDraft("");
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2 pt-3 pb-1">
        <h3 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
          Folders
        </h3>
        <button
          type="button"
          onClick={startCreate}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="New folder"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      <button
        type="button"
        onClick={() => selectFolder(null)}
        className={`w-full text-left px-2 py-1 rounded text-xs flex items-center gap-2 transition-colors min-h-[28px] ${
          selectedFolderId === null
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent/40"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-3.5 w-3.5"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
        All snippets
      </button>

      {isCreating && (
        <div className="px-2 py-1 flex items-center gap-2 min-h-[28px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
          >
            <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
          </svg>
          <input
            ref={inputRef}
            value={draft}
            placeholder="Folder name"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitCreate}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitCreate();
              else if (e.key === "Escape") cancelCreate();
            }}
            className="flex-1 bg-transparent border border-primary rounded px-1.5 py-0.5 text-xs outline-none focus:ring-0"
          />
        </div>
      )}

      {sorted.map((f) => (
        <FolderItem
          key={f.id}
          folder={f}
          active={selectedFolderId === f.id}
          renaming={renamingId === f.id}
          onStartRename={() => setRenamingId(f.id)}
          onEndRename={() => setRenamingId(null)}
        />
      ))}
    </div>
  );
};
