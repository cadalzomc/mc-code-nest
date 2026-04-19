import { AuthService } from "@/lib/services/auth.service";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";

export const initAppSession = async (): Promise<void> => {
  // Apply persisted theme immediately
  const theme = useSnippetStore.getState().theme;
  if (theme === "dark") document.documentElement.classList.add("dark");

  if (!isSupabaseConfigured()) return;

  try {
    const session = await AuthService.getSession();
    if (session?.user) {
      useSnippetStore.getState().setSession({
        id: session.user.id,
        email: session.user.email ?? "",
      });
      await useSnippetStore.getState().loadSnippets();
      await useSnippetStore.getState().loadFolders();
    }

    AuthService.onAuthStateChange((_event, sess) => {
      if (sess?.user) {
        useSnippetStore.getState().setSession({
          id: sess.user.id,
          email: sess.user.email ?? "",
        });
      } else {
        useSnippetStore.getState().setSession(null);
      }
    });
  } catch {
    // Silent: keep app usable even if init fails
  }
};
