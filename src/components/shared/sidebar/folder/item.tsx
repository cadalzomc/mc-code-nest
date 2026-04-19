import { useEffect, useRef, useState } from "react";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import type { IFolder } from "@/lib/models/folder";

interface IProps {
  folder: IFolder;
  active: boolean;
  renaming: boolean;
  onStartRename: () => void;
  onEndRename: () => void;
}

export const FolderItem = ({ folder, active, renaming, onStartRename, onEndRename }: IProps) => {
  const selectFolder = useSnippetStore((s) => s.selectFolder);
  const renameFolder = useSnippetStore((s) => s.renameFolder);
  const removeFolder = useSnippetStore((s) => s.removeFolder);

  const [value, setValue] = useState(folder.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renaming) {
      setValue(folder.name);
      // focus + select-all on next tick
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [renaming, folder.name]);

  const commit = async () => {
    const trimmed = value.trim();
    onEndRename();
    if (!trimmed || trimmed === folder.name) return;
    try {
      await renameFolder(folder.id, trimmed);
    } catch {
      // ignore
    }
  };

  const cancel = () => {
    setValue(folder.name);
    onEndRename();
  };

  if (renaming) {
    return (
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
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            else if (e.key === "Escape") cancel();
          }}
          className="flex-1 bg-transparent border border-primary rounded px-1.5 py-0.5 text-xs outline-none focus:ring-0"
        />
      </div>
    );
  }

  return (
    <div
      className={`group flex items-center gap-2 px-2 py-1 rounded text-xs cursor-pointer transition-colors min-h-[28px] ${
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent/40"
      }`}
      onClick={() => selectFolder(folder.id)}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onStartRename();
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-3.5 w-3.5 shrink-0"
      >
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
      </svg>
      <span className="flex-1 truncate">{folder.name}</span>
      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onStartRename();
          }}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Rename"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            width="12"
            height="12"
          >
            <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm(`Delete folder "${folder.name}"? Snippets inside will be unassigned.`)) {
              void removeFolder(folder.id);
            }
          }}
          className="text-muted-foreground hover:text-destructive"
          aria-label="Delete"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            width="12"
            height="12"
          >
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};
