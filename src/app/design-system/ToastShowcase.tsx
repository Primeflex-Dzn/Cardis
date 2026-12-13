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
              Sonner default toasts
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              Top-center (`--toast-viewport-offset`), light theme, no close
              button, up to {toastMotionDefaults.maxVisible} visible. Toasts use
              Sonner&apos;s default look, font, duration, and motion (an explicit
              design-system exception). The stack is collapsed; hover it to
              expand, hover pauses auto-dismiss, swipe to dismiss.
            </p>
          </div>
          <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
            Sonner default
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-message"
            onClick={() =>
              toast.message({
                title: "Draft synced",
                description: "Saved locally in this browser.",
              })
            }
          >
            Message
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-success"
            onClick={() =>
              toast.success({
                title: "Card updated",
                description: "Your palette was applied.",
              })
            }
          >
            Success
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-info"
            onClick={() =>
              toast.info({
                title: "Tip",
                description: "Hover the stack to expand it.",
              })
            }
          >
            Info
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-warning"
            onClick={() =>
              toast.warning({
                title: "Heads up",
                description: "This is Sonner's default warning toast.",
              })
            }
          >
            Warning
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-error"
            onClick={() =>
              toast.error({
                title: "Low contrast",
                description:
                  "Primary Text may be hard to read on Background Color.",
              })
            }
          >
            Error (contrast)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-action"
            onClick={() =>
              toast.message({
                title: "Color reset",
                description: "Primary Text returned to its default.",
                action: {
                  label: "Undo",
                  onClick: () =>
                    toast.success({
                      title: "Action clicked",
                      description: "Action callback fired.",
                    }),
                },
              })
            }
          >
            With action
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-stack"
            onClick={() => {
              for (let i = 1; i <= STACK_DEMO_COUNT; i += 1) {
                toast.error({
                  title: `Low contrast #${i}`,
                  description:
                    "Primary Text may be hard to read on Background Color.",
                });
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
