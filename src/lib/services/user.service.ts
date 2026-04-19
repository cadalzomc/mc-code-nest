import { supabase } from "@/lib/supabase/client";
import type { IProfile } from "@/lib/models/user";

const TABLE = "profiles";

export const UserService = {
  getProfile: async (userId: string): Promise<IProfile | null> => {
    const { data, error } = await supabase.from(TABLE).select("*").eq("id", userId).maybeSingle();
    if (error) throw error;
    return (data as IProfile) ?? null;
  },

  updateProfile: async (userId: string, patch: Partial<IProfile>): Promise<IProfile> => {
    const { data, error } = await supabase
      .from(TABLE)
      .update(patch)
      .eq("id", userId)
      .select()
      .single();
    if (error) throw error;
    return data as IProfile;
  },
};
