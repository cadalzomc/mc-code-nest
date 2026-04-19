import { useEffect } from "react";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";

interface IShortcutHandlers {
  onNew?: () => void;
  onFocusSearch?: () => void;
  onCopySelected?: () => void;
}

const isEditableTarget = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (el.isContentEditable) return true;
  return false;
};

export const useKeyboardShortcuts = (handlers: IShortcutHandlers): void => {
  const toggleFavoritesOnly = useSnippetStore((s) => s.toggleFavoritesOnly);
  const toggleSidebar = useSnippetStore((s) => s.toggleSidebar);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      const editable = isEditableTarget(e.target);
      const key = e.key.toLowerCase();

      // Allow Ctrl/Cmd+K and Ctrl/Cmd+Enter even from inputs (search focus / copy)
      if (key === "k") {
        e.preventDefault();
        handlers.onFocusSearch?.();
        return;
      }
      if (key === "enter") {
        e.preventDefault();
        handlers.onCopySelected?.();
        return;
      }

      if (editable) return;

      if (key === "n") {
        e.preventDefault();
        handlers.onNew?.();
      } else if (key === "f") {
        e.preventDefault();
        toggleFavoritesOnly();
      } else if (key === "b") {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handlers, toggleFavoritesOnly, toggleSidebar]);
};
