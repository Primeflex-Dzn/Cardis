"use client";

import {
  ArrowCounterClockwise,
  Link as LinkIcon,
  LinkBreak,
  Plus,
  QrCode,
  Question,
  Warning,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { tooltipTokenUsages, type TokenStatus } from "@/design-system/tokens";

function TooltipStatusBadge({ status }: { status: TokenStatus }) {
  const styles =
    status === "paper"
      ? "bg-surface-muted text-text"
      : status === "reference"
        ? "bg-primary text-primary-foreground"
        : "bg-brand-accent-soft text-brand-accent-foreground";

  const label =
    status === "paper"
      ? "Paper"
      : status === "reference"
        ? "Reference"
        : "Derived";

  return (
    <span
      className={`inline-flex items-center rounded-xs px-1.5 py-0.5 text-[10px] leading-3 font-medium ${styles}`}
    >
      {label}
    </span>
  );
}

export function TooltipShowcase() {
  return (
    <div className="space-y-6">
      {/* Row 1: Travel strip + Variants */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
          <div className="space-y-1">
            <h3 className="text-sm leading-5 font-medium text-text">
              Shared surface (delayed in, travels, instant out)
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              Hovering the first button waits 80ms; moving across adjacent
              buttons opens immediately within 400ms and glides smoothly between
              targets. Leaving closes at 0ms. Test with{" "}
              <code className="font-mono text-text">?motion=slow</code> to inspect
              the 5x slowed open and travel animations (80ms delay stays fixed).
            </p>
          </div>
          <div
            data-testid="tooltip-travel-strip"
            className="flex flex-wrap items-center gap-2 pt-2"
          >
            <Tooltip content="Add new line" side="top">
              <Button
                variant="secondary"
                size="sm"
                className="w-8 px-0"
                aria-label="Add new line"
                data-testid="tooltip-strip-add"
              >
                <Plus size={16} weight="bold" aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip content="Reset colors to template defaults" side="top">
              <Button
                variant="secondary"
                size="sm"
                className="w-8 px-0"
                aria-label="Reset colors"
                data-testid="tooltip-strip-reset"
              >
                <ArrowCounterClockwise
                  size={16}
                  weight="bold"
                  aria-hidden="true"
                />
              </Button>
            </Tooltip>
            <Tooltip content="Linked color active" side="top">
              <Button
                variant="secondary"
                size="sm"
                className="w-8 px-0"
                aria-label="Linked color status"
                data-testid="tooltip-strip-link"
              >
                <LinkIcon size={16} weight="bold" aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip content="Unlink from parent color" side="top">
              <Button
                variant="secondary"
                size="sm"
                className="w-8 px-0"
                aria-label="Unlink color"
                data-testid="tooltip-strip-unlink"
              >
                <LinkBreak size={16} weight="bold" aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip content="Open QR code tab" side="top">
              <Button
                variant="secondary"
                size="sm"
                className="w-8 px-0"
                aria-label="Open QR code tab"
                data-testid="tooltip-strip-qr"
              >
                <QrCode size={16} weight="bold" aria-hidden="true" />
              </Button>
            </Tooltip>
            <Tooltip content="Help information" side="top">
              <Button
                variant="secondary"
                size="sm"
                className="w-8 px-0"
                aria-label="Help information"
                data-testid="tooltip-strip-help"
              >
                <Question size={16} weight="bold" aria-hidden="true" />
              </Button>
            </Tooltip>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
          <div className="space-y-1">
            <h3 className="text-sm leading-5 font-medium text-text">
              Content variants
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              Supports short single-line hints, title + description pairs, and
              inline keyboard shortcut badges.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Tooltip content="Reset to default">
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-variant-short"
              >
                Short line
              </Button>
            </Tooltip>
            <Tooltip
              title="Linked color"
              description="Follows Primary Color automatically until you pick a different swatch."
            >
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-variant-title-desc"
              >
                Title + description
              </Button>
            </Tooltip>
            <Tooltip content="Duplicate card" shortcut="Ctrl D">
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-variant-shortcut"
              >
                Shortcut hint
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Row 2: Placements + Wrapping & Disabled */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
          <div className="space-y-1">
            <h3 className="text-sm leading-5 font-medium text-text">
              Placements & collision flipping
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              8px trigger offset and automatic flipping with an 8px viewport
              padding.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Tooltip content="Top placement (8px gap)" side="top">
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-side-top"
              >
                Top
              </Button>
            </Tooltip>
            <Tooltip content="Right placement (8px gap)" side="right">
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-side-right"
              >
                Right
              </Button>
            </Tooltip>
            <Tooltip content="Bottom placement (8px gap)" side="bottom">
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-side-bottom"
              >
                Bottom
              </Button>
            </Tooltip>
            <Tooltip content="Left placement (8px gap)" side="left">
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-side-left"
              >
                Left
              </Button>
            </Tooltip>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
          <div className="space-y-1">
            <h3 className="text-sm leading-5 font-medium text-text">
              Wrapping & disabled triggers
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              Long strings wrap within 240px. Disabled controls sit inside a
              focusable wrapper so keyboard focus and hover still trigger.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Tooltip content="Linked to Background Color. This color updates automatically whenever Background Color changes.">
              <Button
                variant="secondary"
                size="sm"
                data-testid="tooltip-wrap-long"
              >
                Long multi-word wrap
              </Button>
            </Tooltip>
            <Tooltip content="Upgrade to Pro to unlock PDF vector export.">
              <span
                tabIndex={0}
                data-testid="tooltip-disabled-wrapper"
                className="inline-flex cursor-not-allowed rounded-md outline-none focus-visible:shadow-input-focus"
              >
                <Button variant="secondary" size="sm" disabled>
                  Disabled trigger
                </Button>
              </span>
            </Tooltip>
            <Tooltip content="Low contrast warning indicator" side="top">
              <button
                type="button"
                aria-label="Low contrast indicator example"
                className="inline-flex size-8 cursor-help items-center justify-center rounded-md border border-border bg-surface text-danger outline-none focus-visible:shadow-input-focus"
              >
                <Warning size={16} weight="fill" aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Tooltip tokens table */}
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <div className="border-b border-border px-4 py-3">
          <h3 className="text-sm leading-5 font-medium text-text">
            Tooltip tokens (Paper, Reference & Derived)
          </h3>
          <p className="mt-0.5 text-xs leading-4 text-text-muted">
            Visual surface tokens map onto Cardis Paper tokens; timing and
            travel curves come from transitions.dev (Reference) plus Cardis
            constraints (Derived).
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs leading-4">
            <thead>
              <tr className="border-b border-border bg-canvas text-text-muted">
                <th className="px-4 py-2 font-medium">Token</th>
                <th className="px-4 py-2 font-medium">CSS Variable</th>
                <th className="px-4 py-2 font-medium">Value</th>
                <th className="px-4 py-2 font-medium">Usage</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tooltipTokenUsages.map((token) => (
                <tr key={token.name}>
                  <td className="px-4 py-2.5 font-mono text-text">
                    {token.name}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-text-muted">
                    {token.cssVar}
                  </td>
                  <td className="max-w-[260px] truncate px-4 py-2.5 font-mono text-text">
                    {token.value}
                  </td>
                  <td className="px-4 py-2.5 text-text-muted">{token.usage}</td>
                  <td className="px-4 py-2.5">
                    <TooltipStatusBadge status={token.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
