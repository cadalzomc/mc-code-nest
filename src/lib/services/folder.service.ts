import { supabase } from "@/lib/supabase/client";
import type { IFolder } from "@/lib/models/folder";

const TABLE = "folders";

export const FolderService = {
  getFolders: async (): Promise<IFolder[]> => {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []) as IFolder[];
  },

  createFolder: async (name: string): Promise<IFolder> => {
    const { data: userRes } = await supabase.auth.getUser();
    const user_id = userRes.user?.id;
    if (!user_id) throw new Error("Not authenticated");

    const { data, error } = await supabase.from(TABLE).insert({ user_id, name }).select().single();
    if (error) throw error;
    return data as IFolder;
  },

  updateFolder: async (id: string, name: string): Promise<IFolder> => {
    const { data, error } = await supabase
      .from(TABLE)
      .update({ name })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as IFolder;
  },

  deleteFolder: async (id: string): Promise<void> => {
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) throw error;
  },
};
