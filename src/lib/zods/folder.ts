import { z } from "zod";

export const folderSchema = z.object({
  name: z.string().trim().min(1, { message: "Name required" }).max(60),
});

export type IFolderInput = z.infer<typeof folderSchema>;
