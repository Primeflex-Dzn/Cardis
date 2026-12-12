"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "cn";
import { useTabPanelPresent } from "@/components/ui/tabs";

function Popover({ actionsRef, ...props }: PopoverPrimitive.Root.Props) {
  const internalActionsRef =
    React.useRef<PopoverPrimitive.Root.Actions | null>(null);
  const resolvedActionsRef = actionsRef ?? internalActionsRef;
  const isPanelPresent = useTabPanelPresent();

  React.useEffect(() => {
    if (!isPanelPresent) {
      resolvedActionsRef.current?.close();
    }
  }, [isPanelPresent, resolvedActionsRef]);

  return (
    <PopoverPrimitive.Root
      data-slot="popover"
      actionsRef={resolvedActionsRef}
      {...props}
    />
  );
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "end",
  alignOffset = 0,
  initialFocus,
  finalFocus,
  children,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          initialFocus={initialFocus}
          finalFocus={finalFocus}
          className={cn(
            "z-50 w-fit origin-(--transform-origin) rounded-lg border border-border bg-surface p-3 text-text shadow-popover outline-none transition-[opacity,transform] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none",
            className
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverClose({ ...props }: PopoverPrimitive.Close.Props) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export { Popover, PopoverTrigger, PopoverContent, PopoverClose };
