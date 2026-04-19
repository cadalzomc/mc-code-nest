import { forwardRef } from "react";
import { Input } from "@/components/ui/input";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { cn } from "@/lib/utils/cn";

export const SearchInput = forwardRef<HTMLInputElement, { className?: string }>(
  ({ className }, ref) => {
    const searchQuery = useSnippetStore((s) => s.searchQuery);
    const setSearchQuery = useSnippetStore((s) => s.setSearchQuery);

    return (
      <div className={cn("relative w-full max-w-md", className)}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <Input
          ref={ref}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search snippets…  (⌘K)"
          className="pl-8 pr-14 h-8 text-xs"
        />
        <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground font-mono">
          ⌘K
        </kbd>
      </div>
    );
  },
);
SearchInput.displayName = "SearchInput";
