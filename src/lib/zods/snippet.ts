import { z } from "zod";

export const snippetSchema = z.object({
  title: z.string().trim().min(1, { message: "Title required" }).max(120),
  description: z.string().max(500).optional().or(z.literal("")),
  code: z.string().min(1, { message: "Code cannot be empty" }).max(20000),
  tags: z.array(z.string().trim().min(1).max(32)).max(20),
  folder_id: z.string().nullable().optional(),
});

export type ISnippetInput = z.infer<typeof snippetSchema>;
