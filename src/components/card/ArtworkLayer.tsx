"use client";

import type {
  ArtworkLayer as ArtworkLayerType,
  TemplateColors,
} from "@/lib/template-schema";
import { INLINE_SVG_ASSETS } from "@/templates/inline-svg-assets";

interface ArtworkLayerProps {
  layer: ArtworkLayerType;
  colors: TemplateColors;
}

export function ArtworkLayer({ layer, colors }: ArtworkLayerProps) {
  const isTinted = layer.tint !== undefined;
  const svgMarkup = isTinted ? (INLINE_SVG_ASSETS[layer.src] ?? null) : null;
  const tintColor = layer.tint ? colors[layer.tint].default : undefined;

  return (
    <div
      data-layer-id={layer.id}
      data-layer-type="artwork"
      data-artwork-ready={!isTinted || svgMarkup !== null ? "true" : "false"}
      style={{
        boxSizing: "border-box",
        width: `${layer.width}px`,
        height: `${layer.height}px`,
        color: tintColor,
        flexShrink: 0,
      }}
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
