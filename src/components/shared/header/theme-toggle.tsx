import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/lib/hooks/common/use-theme";
import { Moon, Sun } from "lucide-react";

export const ThemeToggle = () => {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
      <Sun className="h-3.5 w-3.5" />
      <Switch
        checked={isDark}
        onCheckedChange={toggle}
        aria-label="Toggle theme"
      />
      <Moon className="h-3.5 w-3.5" />
    </label>
  );
};
