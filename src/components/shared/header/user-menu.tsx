import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { ChevronDown } from "lucide-react";

interface IProps {
  onOpenAccount: () => void;
  onOpenSettings: () => void;
}

export const UserMenu = ({ onOpenAccount, onOpenSettings }: IProps) => {
  const user = useSnippetStore((s) => s.user);
  const logout = useSnippetStore((s) => s.logout);

  if (!user) return null;
  const initials = user.email.slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md p-1 hover:bg-muted transition-colors"
          aria-label="User menu"
        >
          <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground grid place-items-center text-[11px] font-semibold">
            {initials}
          </span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onOpenAccount}>Account</DropdownMenuItem>
        <DropdownMenuItem onSelect={onOpenSettings}>Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => void logout()}
          className="text-destructive focus:text-destructive"
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
