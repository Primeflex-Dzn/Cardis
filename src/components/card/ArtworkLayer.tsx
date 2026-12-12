"use client";

import type { CSSProperties } from "react";
import type {
  ArtworkLayer as ArtworkLayerType,
  ResolvedColors,
} from "@/lib/template-schema";
import { INLINE_SVG_ASSETS } from "@/templates/inline-svg-assets";

interface ArtworkLayerProps {
  layer: ArtworkLayerType;
  colors: ResolvedColors;
}

export function ArtworkLayer({ layer, colors }: ArtworkLayerProps) {
  const hasTintSlots =
    layer.tints !== undefined && Object.keys(layer.tints).length > 0;
  const isTinted = layer.tint !== undefined || hasTintSlots;
  const svgMarkup = isTinted ? (INLINE_SVG_ASSETS[layer.src] ?? null) : null;
  const tintColor = layer.tint ? colors[layer.tint] : undefined;

  const style: CSSProperties & Record<`--card-slot-${string}`, string> = {
    boxSizing: "border-box",
    width: `${layer.width}px`,
    height: `${layer.height}px`,
    color: tintColor,
    flexShrink: 0,
  };

  if (layer.tints) {
    for (const [slotName, roleId] of Object.entries(layer.tints)) {
      const slotColor = colors[roleId];
      if (slotColor) {
        style[`--card-slot-${slotName}`] = slotColor;
      }
    }
  }

  return (
    <div
      data-layer-id={layer.id}
      data-layer-type="artwork"
      data-artwork-ready={!isTinted || svgMarkup !== null ? "true" : "false"}
      style={style}
    >
      {isTinted ? (
        svgMarkup ? (
          <div
            style={{ width: "100%", height: "100%" }}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : null
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={layer.src}
          alt={layer.label}
          style={{
            width: "100%",
            height: "100%",
            objectFit: layer.replaceable?.fit ?? "contain",
            display: "block",
          }}
        />
      )}
    </div>
  );
}
