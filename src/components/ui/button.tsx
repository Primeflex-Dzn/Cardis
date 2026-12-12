"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { CaretDown } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:bg-surface-disabled disabled:text-text-muted disabled:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-text hover:bg-surface-disabled",
        accent:
          "bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent/90",
        ghost: "bg-transparent text-text hover:bg-surface-muted",
        dropdown: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-danger text-primary-foreground hover:bg-danger/90",
      },
      size: {
        default:
          "h-10 gap-2 rounded-md px-4 py-2 text-sm leading-5 tracking-[-0.2px]",
        sm: "h-8 gap-1.5 rounded-sm px-3 py-1.5 text-[13px] leading-5 tracking-[-0.2px]",
        icon: "size-6 gap-0 rounded-xs p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

function Button({
  className,
  variant = "primary",
  size = "default",
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonProps) {
  const trailingIcon =
    rightIcon ??
    (variant === "dropdown" ? (
      <CaretDown size={14} weight="bold" aria-hidden="true" />
    ) : null);

  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {leftIcon}
      {children}
      {trailingIcon}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
