import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap select-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        chip: "h-8 gap-1.5 rounded-sm bg-surface px-3 py-2 text-[13px] leading-5 font-medium tracking-[-0.2px] text-text",
        promo:
          "gap-0.5 bg-transparent px-0 text-sm leading-5 font-semibold tracking-[-0.2px] text-brand-accent",
        accent:
          "size-6 rounded-xs bg-brand-accent text-brand-accent-foreground",
        "accent-soft":
          "size-6 rounded-xs bg-brand-accent-soft text-brand-accent-foreground",
      },
    },
    defaultVariants: {
      variant: "chip",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant = "chip", ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
