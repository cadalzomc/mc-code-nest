import { useEffect } from "react";
import { useSnippetStore, type Theme } from "@/lib/stores/use-snippet-store";

export const useTheme = (): { theme: Theme; setTheme: (t: Theme) => void; toggle: () => void } => {
  const theme = useSnippetStore((s) => s.theme);
  const setTheme = useSnippetStore((s) => s.setTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  return {
    theme,
    setTheme,
    toggle: () => setTheme(theme === "dark" ? "light" : "dark"),
  };
};
