import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/shared/search/search-input";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { forwardRef } from "react";

interface IProps {
  onNewSnippet: () => void;
  onOpenAccount: () => void;
  onOpenSettings: () => void;
  onToggleMobileSidebar?: () => void;
}

export const WorkspaceHeader = forwardRef<HTMLInputElement, IProps>(
  ({ onNewSnippet, onOpenAccount, onOpenSettings, onToggleMobileSidebar }, ref) => {
    const toggleSidebar = useSnippetStore((s) => s.toggleSidebar);
    const sidebarCollapsed = useSnippetStore((s) => s.sidebarCollapsed);

    return (
      <header className="h-12 shrink-0 border-b border-border bg-card/50 backdrop-blur flex items-center gap-3 px-3">
        {/* desktop sidebar collapse */}
        <button
          type="button"
          onClick={toggleSidebar}
          className="hidden lg:grid h-7 w-7 place-items-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 3v18" />
          </svg>
        </button>

        {/* tablet hamburger */}
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="lg:hidden hidden sm:grid h-7 w-7 place-items-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Toggle sidebar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
        )}

        <SearchInput ref={ref} />

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Button size="sm" onClick={onNewSnippet} className="h-7 text-xs gap-1.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="h-3.5 w-3.5"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className="hidden sm:inline">New</span>
            <kbd className="ml-1 text-[10px] opacity-70 font-mono hidden sm:inline">⌘N</kbd>
          </Button>

          <ThemeToggle />

          <UserMenu onOpenAccount={onOpenAccount} onOpenSettings={onOpenSettings} />
        </div>
      </header>
    );
  },
);
WorkspaceHeader.displayName = "WorkspaceHeader";
