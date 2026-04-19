import { supabase } from "@/lib/supabase/client";
import type { ISnippet } from "@/lib/models/snippet";
import type { ISnippetInput } from "@/lib/zods/snippet";

const TABLE = "snippets";

export const SnippetService = {
  getSnippets: async (): Promise<ISnippet[]> => {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as ISnippet[];
  },

  createSnippet: async (input: ISnippetInput): Promise<ISnippet> => {
    const { data: userRes } = await supabase.auth.getUser();
    const user_id = userRes.user?.id;
    if (!user_id) throw new Error("Not authenticated");

    const payload = {
      user_id,
      title: input.title,
      description: input.description || null,
      code: input.code,
      tags: input.tags,
      folder_id: input.folder_id ?? null,
    };
    const { data, error } = await supabase.from(TABLE).insert(payload).select().single();
    if (error) throw error;
    return data as ISnippet;
  },

  updateSnippet: async (id: string, patch: Partial<ISnippet>): Promise<ISnippet> => {
    const { data, error } = await supabase.from(TABLE).update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data as ISnippet;
  },

  deleteSnippet: async (id: string): Promise<void> => {
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) throw error;
  },

  toggleFavorite: async (id: string, value: boolean): Promise<ISnippet> => {
    return SnippetService.updateSnippet(id, { is_favorite: value });
  },

  incrementCopyCount: async (id: string, current: number): Promise<ISnippet> => {
    return SnippetService.updateSnippet(id, { copy_count: current + 1 });
  },
};
