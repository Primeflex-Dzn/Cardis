"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type {
  TemplateColors,
  TextLayer as TextLayerType,
} from "@/lib/template-schema";

const FONT_FAMILY_MAP: Record<string, string> = {
  Inter: "var(--font-card-inter), system-ui, sans-serif",
  "Inter Tight": "var(--font-card-inter-tight), system-ui, sans-serif",
};

function resolveFontFamily(fontFamily: string): string {
  return FONT_FAMILY_MAP[fontFamily] ?? fontFamily;
}

interface FitState {
  key: string;
  fontSize: number;
  truncated: boolean;
}

interface TextLayerProps {
  layer: TextLayerType;
  colors: TemplateColors;
}

export function TextLayer({ layer, colors }: TextLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const fitKey = [
    layer.content,
    layer.fontFamily,
    layer.fontSize,
    layer.fontWeight,
    layer.lineHeight,
    layer.letterSpacing,
    layer.maxWidth ?? "",
    layer.maxLines ?? "",
    layer.minFontSize ?? "",
    layer.overflow,
  ].join("|");

  const [fitState, setFitState] = useState<FitState>(() => ({
    key: fitKey,
    fontSize: layer.fontSize,
    truncated: false,
  }));

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const minSize = layer.minFontSize ?? (layer.overflow === "shrink" ? 8 : layer.fontSize);

    const fit = () => {
      let current = layer.fontSize;
      let truncated = false;

      if (layer.overflow === "shrink" && layer.maxWidth) {
        const maxWidth = layer.maxWidth;
        el.style.fontSize = `${current}px`;

        while (el.scrollWidth > maxWidth + 0.5 && current > minSize) {
          current = Math.max(minSize, Number((current - 0.5).toFixed(2)));
          el.style.fontSize = `${current}px`;
        }

        truncated = el.scrollWidth > maxWidth + 0.5;
      } else if (layer.overflow === "wrap" && layer.maxLines) {
        const maxLines = layer.maxLines;
        const prevDisplay = el.style.display;
        const prevClamp = el.style.webkitLineClamp;
        const prevOverflow = el.style.overflow;

        // Temporarily unclamp to measure full wrapped height/width cleanly before paint.
        el.style.display = "block";
        el.style.webkitLineClamp = "unset";
        el.style.overflow = "visible";

        const fitsWithinLines = (size: number) => {
          el.style.fontSize = `${size}px`;
          const singleLineHeight = size * layer.lineHeight;
          const allowedHeight = singleLineHeight * maxLines + singleLineHeight * 0.35;
          const tooTall = el.scrollHeight > allowedHeight;
          const tooWide = el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
          return !tooTall && !tooWide;
        };

        while (!fitsWithinLines(current) && current > minSize) {
          current = Math.max(minSize, Number((current - 0.5).toFixed(2)));
        }

        truncated = !fitsWithinLines(current);

        el.style.display = prevDisplay || "-webkit-box";
        el.style.webkitLineClamp = prevClamp || String(maxLines);
        el.style.overflow = prevOverflow || "hidden";
      } else {
        el.style.fontSize = `${current}px`;
      }

      setFitState((prev) =>
        prev.key === fitKey &&
        prev.fontSize === current &&
        prev.truncated === truncated
          ? prev
          : { key: fitKey, fontSize: current, truncated }
      );
    };

    fit();

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (!cancelled) fit();
          })
        : null;
    observer?.observe(el);

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [
    fitKey,
    layer.fontSize,
    layer.lineHeight,
    layer.maxLines,
    layer.maxWidth,
    layer.minFontSize,
    layer.overflow,
  ]);

  const activeFontSize =
    fitState.key === fitKey ? fitState.fontSize : layer.fontSize;
  const isTruncated = fitState.key === fitKey ? fitState.truncated : false;

  const isMultiLineClamped =
    layer.overflow === "wrap" && layer.maxLines !== undefined;
  const isSingleLineShrink = layer.overflow === "shrink";

  const style: CSSProperties = {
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
    whiteSpace: isSingleLineShrink ? "nowrap" : "normal",
    overflowWrap: layer.overflow === "wrap" ? "break-word" : undefined,
    ...(isSingleLineShrink
      ? {
          overflow: "hidden",
          textOverflow: "ellipsis",
        }
      : {}),
    ...(isMultiLineClamped
      ? {
          display: "-webkit-box",
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: layer.maxLines,
          overflow: "hidden",
          textOverflow: "ellipsis",
        }
      : {}),
  };

  return (
    <div
      ref={ref}
      data-layer-id={layer.id}
      data-layer-type="text"
      data-fitted-font-size={String(activeFontSize)}
      data-truncated={isTruncated ? "true" : "false"}
      style={style}
    >
      {layer.content}
    </div>
  );
}
