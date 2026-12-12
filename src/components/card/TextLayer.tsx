"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { TemplateColors, TextLayer as TextLayerType } from "@/lib/template-schema";

const FONT_FAMILY_MAP: Record<string, string> = {
  Inter: "var(--font-card-inter), system-ui, sans-serif",
  "Inter Tight": "var(--font-card-inter-tight), system-ui, sans-serif",
};

function resolveFontFamily(fontFamily: string): string {
  return FONT_FAMILY_MAP[fontFamily] ?? fontFamily;
}

interface TextLayerProps {
  layer: TextLayerType;
  colors: TemplateColors;
}

export function TextLayer({ layer, colors }: TextLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [fittedFontSize, setFittedFontSize] = useState(layer.fontSize);

  useLayoutEffect(() => {
    if (layer.overflow !== "shrink" || !layer.maxWidth) {
      return;
    }

    const el = ref.current;
    if (!el) return;

    const minSize = layer.minFontSize ?? 8;
    const maxWidth = layer.maxWidth;

    const fit = () => {
      let current = layer.fontSize;
      el.style.fontSize = `${current}px`;
      while (el.scrollWidth > maxWidth && current > minSize) {
        current = Math.max(minSize, current - 0.5);
        el.style.fontSize = `${current}px`;
      }
      setFittedFontSize(current);
    };

    fit();
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });

    return () => {
      cancelled = true;
    };
  }, [
    layer.content,
    layer.fontFamily,
    layer.fontSize,
    layer.fontWeight,
    layer.letterSpacing,
    layer.maxWidth,
    layer.minFontSize,
    layer.overflow,
  ]);

  const activeFontSize =
    layer.overflow === "shrink" ? fittedFontSize : layer.fontSize;

  return (
    <div
      ref={ref}
      data-layer-id={layer.id}
      data-layer-type="text"
      style={{
        boxSizing: "border-box",
        color: colors[layer.color].default,
        fontFamily: resolveFontFamily(layer.fontFamily),
        fontWeight: layer.fontWeight,
        fontSize: `${activeFontSize}px`,
        lineHeight: String(layer.lineHeight),
        letterSpacing:
          layer.letterSpacing === 0 ? undefined : `${layer.letterSpacing}em`,
        textAlign: layer.align,
        width: layer.overflow === "wrap" ? "100%" : "max-content",
        maxWidth: layer.maxWidth ? `${layer.maxWidth}px` : undefined,
        whiteSpace: layer.overflow === "shrink" ? "nowrap" : "normal",
        overflowWrap: layer.overflow === "wrap" ? "break-word" : undefined,
      }}
    >
      {layer.content}
    </div>
  );
}
