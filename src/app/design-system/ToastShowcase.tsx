"use client";

import { useState } from "react";
import { CheckCircle, Info, Warning, XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { toast } from "@/components/ui/toast";

export function ToastShowcase() {
  const [updateCount, setUpdateCount] = useState(1);

  return (
    <div data-testid="ds-toast-showcase" className="flex flex-col gap-4">
      <Panel
        variant="surface"
        className="flex flex-col gap-4 border border-border"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Interactive Toast Triggers
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              Bottom-right viewport (`16px` inset, max `340px` width). Up to 3
              toasts stack upward; extra toasts queue FIFO. Hover or Tab-focus a
              toast to pause its auto-dismiss timer.
            </p>
          </div>
          <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
            Derived
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-default"
            leftIcon={<Info size={14} weight="bold" className="text-info" />}
            onClick={() =>
              toast({
                title: "Draft synced",
                description: "Saved locally in this browser (4000ms auto-dismiss).",
                variant: "default",
              })
            }
          >
            Default (4s)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-success"
            leftIcon={
              <CheckCircle size={14} weight="bold" className="text-success" />
            }
            onClick={() =>
              toast.success({
                title: "Card updated",
                description: "Your theme palette was applied (3000ms auto-dismiss).",
              })
            }
          >
            Success (3s)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-warning"
            leftIcon={
              <Warning size={14} weight="bold" className="text-warning" />
            }
            onClick={() =>
              toast.warning({
                title: "Low contrast",
                description:
                  "Text in this color may be hard to read on Background Color.",
              })
            }
          >
            Warning (7s)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-error"
            leftIcon={
              <XCircle size={14} weight="bold" className="text-danger" />
            }
            onClick={() =>
              toast.error({
                title: "Export failed",
                description:
                  "Sticky error toast stays until dismissed manually.",
              })
            }
          >
            Error (sticky)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-action"
            onClick={() =>
              toast({
                title: "Contrast adjusted",
                description: "Reset Primary Text or keep editing freely.",
                variant: "default",
                action: {
                  label: "Confirm",
                  onClick: () =>
                    toast.success({
                      title: "Action clicked",
                      description: "Action callback fired cleanly.",
                    }),
                },
              })
            }
          >
            With Action
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-stack5"
            onClick={() => {
              for (let i = 1; i <= 5; i += 1) {
                toast({
                  id: `ds-stack-${i}`,
                  title: `Queued toast #${i}`,
                  description:
                    i <= 3
                      ? "Visible immediately (slots 1–3)."
                      : "Held in FIFO queue until an earlier toast leaves.",
                  variant: i % 2 === 0 ? "success" : "default",
                  duration: 0,
                });
              }
            }}
          >
            Stack 5 (3 visible + 2 queued)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-update"
            onClick={() => {
              const next = updateCount + 1;
              setUpdateCount(next);
              toast({
                id: "ds-update-in-place",
                title: `Updated in place (#${next})`,
                description:
                  "Same toast id refreshes content and timer without duplicating.",
                variant: "warning",
              });
            }}
          >
            Update in place
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testid="ds-toast-trigger-short"
            onClick={() =>
              toast({
                id: "ds-hover-pause-test",
                title: "Hover or Tab here to pause",
                description: "Short 1200ms timer resumes when pointer/focus leaves.",
                variant: "default",
                duration: 1200,
              })
            }
          >
            Auto-dismiss (1.2s)
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-testid="ds-toast-trigger-dismiss-all"
            onClick={() => toast.dismissAll()}
          >
            Dismiss all
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-2 border-t border-border pt-3 text-xs text-text-muted md:grid-cols-4">
          <div className="flex items-center gap-2 rounded-md border border-border bg-surface-subtle px-2.5 py-2">
            <Info size={14} weight="bold" className="shrink-0 text-info" />
            <span>default · 4000ms · polite</span>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-border bg-surface-subtle px-2.5 py-2">
            <CheckCircle
              size={14}
              weight="bold"
              className="shrink-0 text-success"
            />
            <span>success · 3000ms · polite</span>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-warning-border bg-warning-soft px-2.5 py-2 text-warning">
            <Warning size={14} weight="bold" className="shrink-0" />
            <span>warning · 7000ms · polite</span>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-border bg-surface-subtle px-2.5 py-2">
            <XCircle size={14} weight="bold" className="shrink-0 text-danger" />
            <span>error · sticky · assertive</span>
          </div>
        </div>
      </Panel>
    </div>
  );
}
