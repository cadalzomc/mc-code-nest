import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { useTheme } from "@/lib/hooks/common/use-theme";

interface IProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export const SettingsModal = ({ open, onOpenChange }: IProps) => {
  const folders = useSnippetStore((s) => s.folders);
  const snippets = useSnippetStore((s) => s.snippets);
  const showCopyCount = useSnippetStore((s) => s.showCopyCount);
  const setShowCopyCount = useSnippetStore((s) => s.setShowCopyCount);
  const defaultFolderId = useSnippetStore((s) => s.defaultFolderId);
  const setDefaultFolderId = useSnippetStore((s) => s.setDefaultFolderId);
  const clearAllData = useSnippetStore((s) => s.clearAllData);
  const { theme, setTheme } = useTheme();

  const [confirmClear, setConfirmClear] = useState(false);

  // local draft mirrors store; "Save" persists by ensuring values are written
  const [draftDefaultFolder, setDraftDefaultFolder] = useState<string>(defaultFolderId ?? "");
  const [draftShowCopy, setDraftShowCopy] = useState<boolean>(showCopyCount);

  const exportSnippets = () => {
    const blob = new Blob([JSON.stringify(snippets, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `snippets-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const save = () => {
    setDefaultFolderId(draftDefaultFolder || null);
    setShowCopyCount(draftShowCopy);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <section className="space-y-2">
              <h3 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Appearance
              </h3>
              <div className="flex items-center justify-between rounded-md border border-border p-3">
                <div>
                  <Label className="text-sm">Theme</Label>
                  <p className="text-[11px] text-muted-foreground">
                    {theme === "dark" ? "Dark mode" : "Light mode"}
                  </p>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
                />
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Preferences
              </h3>
              <div className="rounded-md border border-border p-3 space-y-3">
                <div className="space-y-1">
                  <Label className="text-sm">Default folder</Label>
                  <select
                    value={draftDefaultFolder}
                    onChange={(e) => setDraftDefaultFolder(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">— None —</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Show copy count</Label>
                  <Switch checked={draftShowCopy} onCheckedChange={setDraftShowCopy} />
                </div>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Data
              </h3>
              <div className="rounded-md border border-border p-3 space-y-2">
                <Button variant="outline" onClick={exportSnippets} className="w-full">
                  Export snippets (JSON)
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setConfirmClear(true)}
                  className="w-full text-destructive hover:text-destructive"
                >
                  Clear all data
                </Button>
              </div>
            </section>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all data?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes all snippets and folders from this device. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                clearAllData();
                setConfirmClear(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Clear
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
