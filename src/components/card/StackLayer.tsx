"use client";

import type { CSSProperties } from "react";
import type {
  Layer,
  ResolvedColors,
  StackAlign,
  StackJustify,
  StackLayer as StackLayerType,
} from "@/lib/template-schema";
import { ArtworkLayer } from "./ArtworkLayer";
import { QrLayer } from "./QrLayer";
import { ShapeLayer } from "./ShapeLayer";
import { TextLayer } from "./TextLayer";

const FLEX_ALIGN: Record<StackAlign, CSSProperties["alignItems"]> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
};

const FLEX_JUSTIFY: Record<StackJustify, CSSProperties["justifyContent"]> = {
  start: "flex-start",
  between: "space-between",
  end: "flex-end",
};

export function hasVisibleContent(layer: Layer): boolean {
  if (!layer.visible) return false;
  if (layer.type === "text" && layer.content.trim().length === 0) return false;
  if (layer.type === "stack") {
    return layer.children.some(hasVisibleContent);
  }
  return true;
}

export function renderChildLayer(layer: Layer, colors: ResolvedColors) {
  switch (layer.type) {
    case "text":
      return <TextLayer layer={layer} colors={colors} />;
    case "artwork":
      return <ArtworkLayer layer={layer} colors={colors} />;
    case "shape":
      return <ShapeLayer layer={layer} colors={colors} />;
    case "qr":
      return <QrLayer layer={layer} colors={colors} />;
    case "stack":
      return <StackLayer layer={layer} colors={colors} />;
  }
}

interface StackLayerProps {
  layer: StackLayerType;
  colors: ResolvedColors;
  width?: number;
  height?: number;
}

export function StackLayer({ layer, colors, width, height }: StackLayerProps) {
  const visibleEntries = layer.children
    .map((child, originalIndex) => ({ child, originalIndex }))
    .filter(({ child }) => hasVisibleContent(child));

  if (visibleEntries.length === 0) {
    return null;
  }

  const lastOriginalIndex = layer.children.length - 1;
  const pinLastToEnd =
    layer.justify === "between" && layer.children.length > 1;

  return (
    <div
      data-layer-id={layer.id}
      data-layer-type="stack"
      style={{
        boxSizing: "border-box",
        display: "flex",
        flexDirection: layer.direction,
        gap: `${layer.gap}px`,
        alignItems: FLEX_ALIGN[layer.align],
        justifyContent: FLEX_JUSTIFY[layer.justify],
        width: width !== undefined ? `${width}px` : undefined,
        height: height !== undefined ? `${height}px` : undefined,
      }}
    >
      {visibleEntries.map(({ child, originalIndex }) => {
        const isLastSlot =
          pinLastToEnd && originalIndex === lastOriginalIndex;
        const stretches =
          layer.direction === "column" &&
          child.type === "text" &&
          child.overflow === "wrap";

        const wrapperStyle: CSSProperties | undefined =
          isLastSlot || stretches
            ? {
                ...(stretches ? { alignSelf: "stretch", width: "100%" } : {}),
                ...(isLastSlot
                  ? layer.direction === "row"
                    ? { marginLeft: "auto" }
                    : { marginTop: "auto" }
                  : {}),
              }
            : undefined;

        return (
          <div key={child.id} style={wrapperStyle}>
            {renderChildLayer(child, colors)}
          </div>
        );
      })}
    </div>
  );
}
