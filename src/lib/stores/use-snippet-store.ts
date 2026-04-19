import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ISnippet } from "@/lib/models/snippet";
import type { IFolder } from "@/lib/models/folder";
import type { ISnippetInput } from "@/lib/zods/snippet";
import { AuthService } from "@/lib/services/auth.service";
import { SnippetService } from "@/lib/services/snippet.service";
import { FolderService } from "@/lib/services/folder.service";

export type Theme = "light" | "dark";

interface IAuthUser {
  id: string;
  email: string;
}

interface IStoreState {
  // auth
  isAuthenticated: boolean;
  user: IAuthUser | null;
  authLoading: boolean;

  // data
  snippets: ISnippet[];
  folders: IFolder[];

  // ui
  selectedSnippetId: string | null;
  selectedFolderId: string | null;
  searchQuery: string;
  activeTags: string[];
  favoritesOnly: boolean;
  sidebarCollapsed: boolean;
  theme: Theme;
  recentIds: string[];
  showCopyCount: boolean;
  defaultFolderId: string | null;

  // auth actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setSession: (user: IAuthUser | null) => void;

  // snippet actions
  loadSnippets: () => Promise<void>;
  addSnippet: (input: ISnippetInput) => Promise<ISnippet>;
  updateSnippet: (id: string, patch: Partial<ISnippet>) => Promise<void>;
  deleteSnippet: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  incrementCopyCount: (id: string) => Promise<void>;

  // folder actions
  loadFolders: () => Promise<void>;
  addFolder: (name: string) => Promise<void>;
  renameFolder: (id: string, name: string) => Promise<void>;
  removeFolder: (id: string) => Promise<void>;

  // ui actions
  selectSnippet: (id: string | null) => void;
  selectFolder: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  toggleTag: (tag: string) => void;
  clearTags: () => void;
  toggleFavoritesOnly: () => void;
  toggleSidebar: () => void;
  setTheme: (t: Theme) => void;
  pushRecent: (id: string) => void;
  setShowCopyCount: (v: boolean) => void;
  setDefaultFolderId: (id: string | null) => void;
  clearAllData: () => void;
  resetWorkspace: () => void;
}

export const useSnippetStore = create<IStoreState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      authLoading: false,
      snippets: [],
      folders: [],
      selectedSnippetId: null,
      selectedFolderId: null,
      searchQuery: "",
      activeTags: [],
      favoritesOnly: false,
      sidebarCollapsed: false,
      theme: "dark",
      recentIds: [],
      showCopyCount: true,
      defaultFolderId: null,

      login: async (email, password) => {
        set({ authLoading: true });
        try {
          const data = await AuthService.signIn(email, password);
          const u = data.user;
          if (!u) throw new Error("No user returned");
          set({
            isAuthenticated: true,
            user: { id: u.id, email: u.email ?? email },
          });
          await get().loadSnippets();
          await get().loadFolders();
        } finally {
          set({ authLoading: false });
        }
      },

      logout: async () => {
        try {
          await AuthService.signOut();
        } catch {
          // ignore — clear local state regardless
        }
        get().resetWorkspace();
      },

      setSession: (user) => {
        set({ isAuthenticated: !!user, user });
      },

      loadSnippets: async () => {
        const data = await SnippetService.getSnippets();
        set({ snippets: data });
      },

      addSnippet: async (input) => {
        const created = await SnippetService.createSnippet(input);
        set({ snippets: [created, ...get().snippets], selectedSnippetId: created.id });
        return created;
      },

      updateSnippet: async (id, patch) => {
        const updated = await SnippetService.updateSnippet(id, patch);
        set({
          snippets: get().snippets.map((s) => (s.id === id ? updated : s)),
        });
      },

      deleteSnippet: async (id) => {
        await SnippetService.deleteSnippet(id);
        set({
          snippets: get().snippets.filter((s) => s.id !== id),
          selectedSnippetId: get().selectedSnippetId === id ? null : get().selectedSnippetId,
          recentIds: get().recentIds.filter((r) => r !== id),
        });
      },

      toggleFavorite: async (id) => {
        const s = get().snippets.find((x) => x.id === id);
        if (!s) return;
        const updated = await SnippetService.toggleFavorite(id, !s.is_favorite);
        set({
          snippets: get().snippets.map((x) => (x.id === id ? updated : x)),
        });
      },

      incrementCopyCount: async (id) => {
        const s = get().snippets.find((x) => x.id === id);
        if (!s) return;
        const updated = await SnippetService.incrementCopyCount(id, s.copy_count);
        set({
          snippets: get().snippets.map((x) => (x.id === id ? updated : x)),
        });
      },

      loadFolders: async () => {
        const data = await FolderService.getFolders();
        set({ folders: data });
      },

      addFolder: async (name) => {
        const created = await FolderService.createFolder(name);
        set({ folders: [...get().folders, created] });
      },

      renameFolder: async (id, name) => {
        const updated = await FolderService.updateFolder(id, name);
        set({ folders: get().folders.map((f) => (f.id === id ? updated : f)) });
      },

      removeFolder: async (id) => {
        await FolderService.deleteFolder(id);
        set({
          folders: get().folders.filter((f) => f.id !== id),
          selectedFolderId: get().selectedFolderId === id ? null : get().selectedFolderId,
          // detach snippets locally
          snippets: get().snippets.map((s) => (s.folder_id === id ? { ...s, folder_id: null } : s)),
        });
      },

      selectSnippet: (id) => {
        set({ selectedSnippetId: id });
        if (id) get().pushRecent(id);
      },
      selectFolder: (id) => set({ selectedFolderId: id }),
      setSearchQuery: (q) => set({ searchQuery: q }),
      toggleTag: (tag) => {
        const cur = get().activeTags;
        set({ activeTags: cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag] });
      },
      clearTags: () => set({ activeTags: [] }),
      toggleFavoritesOnly: () => set({ favoritesOnly: !get().favoritesOnly }),
      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      setTheme: (t) => set({ theme: t }),
      pushRecent: (id) => {
        const next = [id, ...get().recentIds.filter((x) => x !== id)].slice(0, 10);
        set({ recentIds: next });
      },
      setShowCopyCount: (v) => set({ showCopyCount: v }),
      setDefaultFolderId: (id) => set({ defaultFolderId: id }),
      clearAllData: () => {
        set({
          snippets: [],
          folders: [],
          selectedSnippetId: null,
          selectedFolderId: null,
          activeTags: [],
          recentIds: [],
        });
      },

      resetWorkspace: () => {
        set({
          isAuthenticated: false,
          user: null,
          snippets: [],
          folders: [],
          selectedSnippetId: null,
          selectedFolderId: null,
          searchQuery: "",
          activeTags: [],
          favoritesOnly: false,
        });
      },
    }),
    {
      name: "snippet-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        snippets: state.snippets,
        folders: state.folders,
        recentIds: state.recentIds,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        showCopyCount: state.showCopyCount,
        defaultFolderId: state.defaultFolderId,
      }),
    },
  ),
);
