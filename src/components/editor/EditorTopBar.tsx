"use client";

import { Fire, PencilSimpleLine, SketchLogo } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function EditorTopBar() {
  return (
    <header
      data-testid="editor-topbar"
      className="flex h-[var(--topbar-height)] shrink-0 items-center justify-between px-4"
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-3.5 shrink-0 rounded-xs bg-card-tag-1"
          />
          <span className="text-[13px] leading-5 tracking-[-0.2px] text-text-muted">
            Crea8lab ceo card
          </span>
        </div>
        <Button
          variant="secondary"
          size="icon"
          type="button"
          aria-label="Edit card name"
        >
          <PencilSimpleLine
            size={14}
            weight="bold"
            className="text-text-muted"
            aria-hidden="true"
          />
        </Button>
      </div>

      <div className="flex items-center gap-8">
        <Badge variant="promo">
          <SketchLogo size={16} weight="bold" aria-hidden="true" />
          <span>Get pro</span>
        </Badge>
        <Badge variant="chip">
          <Fire
            size={16}
            weight="bold"
            className="text-brand-accent"
            aria-hidden="true"
          />
          <span>What’s new?</span>
        </Badge>
      </div>
    </header>
  );
}
