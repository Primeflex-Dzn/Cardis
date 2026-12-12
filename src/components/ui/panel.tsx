import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const panelVariants = cva("rounded-xl p-4", {
  variants: {
    variant: {
      surface: "bg-surface text-text",
      subtle: "bg-surface-subtle text-text",
    },
  },
  defaultVariants: {
    variant: "surface",
  },
});

export interface PanelProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof panelVariants> {}

function Panel({ className, variant = "surface", ...props }: PanelProps) {
  return (
    <div
      data-slot="panel"
      data-variant={variant}
      className={cn(panelVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Panel, panelVariants };
