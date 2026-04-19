import { AccountModal } from "@/components/shared/account-modal";
import { WorkspaceHeader } from "@/components/shared/header/workspace-header";
import { SettingsModal } from "@/components/shared/settings-modal";
import { Sidebar } from "@/components/shared/sidebar/sidebar";
import { SnippetDetail } from "@/components/shared/snippet/snippet-detail";
import { SnippetFormDialog } from "@/components/shared/snippet/snippet-form-dialog";
import { SnippetList } from "@/components/shared/snippet/snippet-list";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useKeyboardShortcuts } from "@/lib/hooks/common/use-keyboard-shortcuts";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";
import { useCallback, useEffect, useRef, useState } from "react";
type IMobileTab = "folders" | "snippets" | "preview";

export const WorkspaceLayout = () => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<IMobileTab>("snippets");

  const selectedId = useSnippetStore((s) => s.selectedSnippetId);
  const sidebarCollapsed = useSnippetStore((s) => s.sidebarCollapsed);
  const incrementCopyCount = useSnippetStore((s) => s.incrementCopyCount);

  // auto-switch mobile tab to preview when a snippet is selected
  useEffect(() => {
    if (selectedId) setMobileTab("preview");
  }, [selectedId]);

  const openNew = useCallback(() => {
    setEditId(null);
    setDialogOpen(true);
  }, []);

  const openEdit = useCallback(() => {
    if (selectedId) {
      setEditId(selectedId);
      setDialogOpen(true);
    }
  }, [selectedId]);

  const copySelected = useCallback(() => {
    const id = useSnippetStore.getState().selectedSnippetId;
    if (!id) return;
    const s = useSnippetStore.getState().snippets.find((x) => x.id === id);
    if (!s) return;
    void navigator.clipboard.writeText(s.code).then(() => {
      void incrementCopyCount(id);
    });
  }, [incrementCopyCount]);

  useKeyboardShortcuts({
    onNew: openNew,
    onFocusSearch: () => searchRef.current?.focus(),
    onCopySelected: copySelected,
  });

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden">
      <div className="flex flex-1 min-h-0">
        {/* Desktop: persistent sidebar (handled by ResizablePanel below).
            We render Sidebar separately for tablet/mobile drawer + desktop column. */}

        {/* Tablet sidebar drawer */}
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            <div className="w-65 h-full bg-sidebar border-r border-sidebar-border">
              <Sidebar />
            </div>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="flex-1 bg-black/40"
              aria-label="Close sidebar"
            />
          </div>
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <WorkspaceHeader
            ref={searchRef}
            onNewSnippet={openNew}
            onOpenAccount={() => setAccountOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
          />

          {/* DESKTOP: 3-pane resizable */}
          <div className="hidden lg:flex flex-1 min-h-0">
            <ResizablePanelGroup direction="horizontal" className="flex-1">
              {!sidebarCollapsed && (
                <>
                  <ResizablePanel defaultSize={22} minSize={150} maxSize={300}>
                    <Sidebar />
                  </ResizablePanel>
                  <ResizableHandle />
                </>
              )}
              <ResizablePanel defaultSize={40} minSize={300} maxSize={400}>
                <SnippetList />
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={38} minSize={25}>
                <SnippetDetail onEdit={openEdit} />
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>

          {/* TABLET: 2-col, list above preview */}
          <div className="hidden sm:flex lg:hidden flex-1 min-h-0 flex-col">
            <div className="flex-1 min-h-0 border-b border-border">
              <SnippetList />
            </div>
            <div className="flex-1 min-h-0">
              <SnippetDetail onEdit={openEdit} />
            </div>
          </div>

          {/* MOBILE: single panel + bottom tabs */}
          <div className="flex sm:hidden flex-1 min-h-0 flex-col">
            <div className="flex-1 min-h-0 overflow-hidden">
              {mobileTab === "folders" && <Sidebar />}
              {mobileTab === "snippets" && <SnippetList />}
              {mobileTab === "preview" && <SnippetDetail onEdit={openEdit} />}
            </div>
            <nav className="h-14 shrink-0 border-t border-border bg-card flex">
              <MobileTabBtn
                label="Folders"
                active={mobileTab === "folders"}
                onClick={() => setMobileTab("folders")}
                icon={
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                }
              />
              <MobileTabBtn
                label="Snippets"
                active={mobileTab === "snippets"}
                onClick={() => setMobileTab("snippets")}
                icon={
                  <>
                    <path d="M4 6h16M4 12h16M4 18h10" />
                  </>
                }
              />
              <MobileTabBtn
                label="Preview"
                active={mobileTab === "preview"}
                onClick={() => setMobileTab("preview")}
                icon={
                  <>
                    <path d="m8 6-6 6 6 6M16 6l6 6-6 6" />
                  </>
                }
              />
            </nav>
          </div>
        </div>
      </div>

      <SnippetFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editId={editId}
      />
      <AccountModal open={accountOpen} onOpenChange={setAccountOpen} />
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
};

const MobileTabBtn = ({
  label,
  active,
  onClick,
  icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
      active ? "text-primary" : "text-muted-foreground hover:text-foreground"
    }`}
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
    >
      {icon}
    </svg>
    {label}
  </button>
);
