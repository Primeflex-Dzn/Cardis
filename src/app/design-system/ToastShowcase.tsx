"use client";

import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { toast } from "@/components/ui/toast";
import { toastMotionDefaults } from "@/design-system/motion";

const STACK_DEMO_COUNT = toastMotionDefaults.maxVisible + 2;

export function ToastShowcase() {
  return (
    <div data-testid="ds-toast-showcase" className="flex flex-col gap-4">
      <Panel
        variant="surface"
        className="flex flex-col gap-4 border border-border"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Sonner rich-colors toasts
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              Top-center (`--toast-viewport-offset`), light theme, `richColors`,
              no close button, up to {toastMotionDefaults.maxVisible} visible
              (`--toast-width`). Error toasts override Sonner&apos;s rich error
              variables with `danger-soft`, `danger-border`, and `danger` plus a
              filled `Warning` triangle icon on a single line; `success`, `info`,
              `warning`, and `message` keep Sonner&apos;s defaults. Sonner owns
              the font, duration, and motion (explicit exception).
            </p>
          </div>
          <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
            Derived error + Sonner rich
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-error"
            onClick={() =>
              toast.error("Primary Text may be hard to read on Background Color.")
            }
          >
            Error (moverr-01)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-error-longest"
            onClick={() =>
              toast.error(
                "Secondary Color may be hard to read on Background Color."
              )
            }
          >
            Error (longest fixture)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-success"
            onClick={() => toast.success("Card updated.")}
          >
            Success (Sonner rich)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-info"
            onClick={() => toast.info("Hover the stack to expand.")}
          >
            Info (Sonner rich)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-warning"
            onClick={() => toast.warning("Default Sonner rich warning.")}
          >
            Warning (Sonner rich)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-message"
            onClick={() => toast.message("Draft synced locally.")}
          >
            Message
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-stack"
            onClick={() => {
              const messages = [
                "Primary Text may be hard to read on Surface Color.",
                "Secondary Text may be hard to read on Surface Color.",
                "Secondary Color may be hard to read on Background Color.",
                "Primary Text may be hard to read on Background Color.",
              ];
              for (const msg of messages.slice(0, STACK_DEMO_COUNT)) {
                toast.error(msg);
              }
            }}
          >
            Stack {STACK_DEMO_COUNT} (shows {toastMotionDefaults.maxVisible})
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-testid="ds-toast-trigger-dismiss-all"
            onClick={() => toast.dismiss()}
          >
            Dismiss all
          </Button>
        </div>
      </Panel>
    </div>
  );
}
