import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSnippetStore } from "@/lib/stores/use-snippet-store";

interface IProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export const AccountModal = ({ open, onOpenChange }: IProps) => {
  const user = useSnippetStore((s) => s.user);
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const initials = (user?.email ?? "?").slice(0, 2).toUpperCase();
  const memberSince = new Date().toLocaleDateString();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Account</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground grid place-items-center text-xl font-semibold">
              {initials}
            </div>
          </div>

          <div className="space-y-1">
            <Label>Email</Label>
            <Input value={user?.email ?? ""} readOnly className="bg-muted/40" />
          </div>

          <div className="space-y-1">
            <Label>Member since</Label>
            <Input value={memberSince} readOnly className="bg-muted/40" />
          </div>

          <div className="pt-2 border-t border-border space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-muted-foreground">Update password</Label>
            </div>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="space-y-2">
                    <Input
                      type="password"
                      placeholder="New password"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      disabled
                    />
                    <Input
                      type="password"
                      placeholder="Confirm password"
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      disabled
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>Coming soon</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
