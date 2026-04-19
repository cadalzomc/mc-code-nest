export interface ISnippet {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  code: string;
  tags: string[];
  is_favorite: boolean;
  copy_count: number;
  created_at: string;
  folder_id: string | null;
}
