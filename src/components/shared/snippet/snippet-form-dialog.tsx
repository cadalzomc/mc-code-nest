import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { snippetSchema } from "@/lib/zods/snippet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface IProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editId: string | null;
}

export const SnippetFormDialog = ({ open, onOpenChange, editId }: IProps) => {
  const folders = useSnippetStore((s) => s.folders);
  const defaultFolderId = useSnippetStore((s) => s.defaultFolderId);
  const snippet = useSnippetStore((s) =>
    editId ? (s.snippets.find((x) => x.id === editId) ?? null) : null,
  );
  const addSnippet = useSnippetStore((s) => s.addSnippet);
  const updateSnippet = useSnippetStore((s) => s.updateSnippet);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [folderId, setFolderId] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(snippet?.title ?? "");
      setDescription(snippet?.description ?? "");
      setCode(snippet?.code ?? "");
      setTagInput(snippet?.tags.join(", ") ?? "");
      setFolderId(snippet?.folder_id ?? (editId ? "" : (defaultFolderId ?? "")));
      setErrors({});
    }
  }, [open, snippet, editId, defaultFolderId]);

  const submit = async () => {
    const tags = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const parsed = snippetSchema.safeParse({
      title,
      description,
      code,
      tags,
      folder_id: folderId || null,
    });
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as string;
        if (!fe[k]) fe[k] = i.message;
      });
      setErrors(fe);
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      if (editId) {
        await updateSnippet(editId, {
          title: parsed.data.title,
          description: parsed.data.description || null,
          code: parsed.data.code,
          tags: parsed.data.tags,
          folder_id: parsed.data.folder_id ?? null,
        });
      } else {
        await addSnippet(parsed.data);
      }
      onOpenChange(false);
    } catch (e) {
      setErrors({ _: e instanceof Error ? e.message : "Failed to save" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[calc(100vw-2rem)] sm:w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editId ? "Edit snippet" : "New snippet"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Debounce hook"
              autoFocus
            />
            {errors.title && <p className="text-[11px] text-destructive">{errors.title}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="desc">Description</Label>
            <Input
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What it does"
            />
            {errors.description && (
              <p className="text-[11px] text-destructive">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="react, hook"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="folder">Folder</Label>
              <Select value={folderId} onValueChange={setFolderId}>
                <SelectTrigger id="folder" className="w-full">
                  <SelectValue placeholder="— None —" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— None —</SelectItem>
                  {folders.map((f) => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="code">Code</Label>
            <Textarea
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={10}
              placeholder="// paste your snippet"
            />
            {errors.code && <p className="text-[11px] text-destructive">{errors.code}</p>}
          </div>

          {errors._ && <p className="text-xs text-destructive">{errors._}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Saving…" : editId ? "Save" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
