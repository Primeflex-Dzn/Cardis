import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

const fieldBaseClassName =
  "w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-[13px] leading-5 tracking-[-0.2px] text-text shadow-input transition-colors outline-none placeholder:text-text-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-brand-accent/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-text-muted aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        fieldBaseClassName,
        "h-10 py-2.5 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs file:font-medium file:text-text",
        className
      )}
      {...props}
    />
  );
}

function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldBaseClassName, "min-h-[88px] resize-y py-3", className)}
      {...props}
    />
  );
}

export { Input, Textarea };
