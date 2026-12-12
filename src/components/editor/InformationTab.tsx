"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Template } from "@/lib/template-schema";
import { useDesignStore } from "@/store/design-store";
import { getTemplateTextFields } from "@/templates";

interface InformationTabProps {
  template: Template;
}

export function InformationTab({ template }: InformationTabProps) {
  const fields = getTemplateTextFields(template);
  const design = useDesignStore((state) => state.design);
  const setText = useDesignStore((state) => state.setText);
  const setVisibility = useDesignStore((state) => state.setVisibility);
  const setActiveSide = useDesignStore((state) => state.setActiveSide);
  const resetDesign = useDesignStore((state) => state.resetDesign);

  return (
    <div className="flex flex-col gap-4">
      {fields.map(({ layer, side }) => {
        const value = design.text[layer.id] ?? layer.content;
        const isVisible = layer.toggleable
          ? (design.visibility[layer.id] ?? layer.visible)
          : layer.visible;
        const inputId = `field-${layer.id}`;

        return (
          <div
            key={layer.id}
            data-field-id={layer.id}
            className="flex flex-col gap-2"
          >
            <div className="flex h-5 items-center justify-between gap-2">
              <Label htmlFor={inputId}>{layer.label}</Label>
              {layer.toggleable ? (
                <Switch
                  checked={isVisible}
                  onCheckedChange={(checked) => setVisibility(layer.id, checked)}
                  aria-label={`Toggle ${layer.label}`}
                />
              ) : null}
            </div>
            <Input
              id={inputId}
              value={value}
              maxLength={layer.maxLength}
              disabled={layer.toggleable && !isVisible}
              onFocus={() => setActiveSide(side)}
              onChange={(event) => setText(layer.id, event.target.value)}
            />
          </div>
        );
      })}

      {process.env.NODE_ENV === "development" ? (
        <button
          type="button"
          onClick={() => {
            void resetDesign();
          }}
          className="cursor-pointer self-start text-xs leading-4 tracking-[-0.2px] text-text-muted underline underline-offset-4 transition-colors hover:text-text"
        >
          Dev: reset card
        </button>
      ) : null}
    </div>
  );
}
