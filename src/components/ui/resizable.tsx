import { cn } from "@/lib/utils/cn";
import * as React from "react";
import { Group, Panel, Separator } from "react-resizable-panels";

type IGroupProps = React.ComponentProps<typeof Group> & {
  direction?: "horizontal" | "vertical";
};

export const ResizablePanelGroup = ({
  className,
  direction,
  ...props
}: IGroupProps) => (
  <Group
    {...props}
    orientation={direction ?? props.orientation}
    className={cn(
      "flex h-full w-full data-[panel-group-orientation=vertical]:flex-col",
      className,
    )}
  />
);

export const ResizablePanel = Panel;

export const ResizableHandle = ({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) => (
  <Separator
    className={cn(
      "relative flex w-px items-center justify-center bg-border transition-colors",
      "hover:bg-primary/60 focus-visible:bg-primary focus-visible:outline-none",
      "after:absolute after:inset-y-0 after:left-1/2 after:w-1.5 after:-translate-x-1/2",
      "data-[panel-resize-handle-orientation=vertical]:h-px data-[panel-resize-handle-orientation=vertical]:w-full",
      className,
    )}
    {...props}
  />
);
