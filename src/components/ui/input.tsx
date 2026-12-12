import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

const fieldBaseClassName =
  "w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-[13px] leading-5 tracking-[-0.2px] text-text shadow-input transition-[border-color,box-shadow,background-color] outline-none placeholder:text-text-placeholder focus-visible:border-input-focus-border focus-visible:shadow-input-focus data-[state=focus]:border-input-focus-border data-[state=focus]:shadow-input-focus aria-invalid:border-input-error-border aria-invalid:shadow-input-error data-[state=error]:border-input-error-border data-[state=error]:shadow-input-error disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-text-muted disabled:shadow-none";

export interface InputProps extends React.ComponentProps<"input"> {
  inputSize?: "default" | "compact";
}

function Input({ className, type, inputSize = "default", ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      data-size={inputSize}
      className={cn(
        fieldBaseClassName,
        inputSize === "compact"
          ? "h-[var(--hex-input-height)] rounded-md border-border-subtle px-2.5 py-1.5 text-sm leading-5 tracking-[-0.2px]"
          : "h-10 py-2.5",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs file:font-medium file:text-text",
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

function FieldError({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-error"
      role="alert"
      className={cn(
        "text-xs leading-4 tracking-[-0.2px] text-danger",
        className
      )}
      {...props}
    />
  );
}

export { Input, Textarea, FieldError };
