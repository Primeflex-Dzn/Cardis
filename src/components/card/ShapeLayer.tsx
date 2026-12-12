"use client";

import type {
  ResolvedColors,
  ShapeLayer as ShapeLayerType,
} from "@/lib/template-schema";

interface ShapeLayerProps {
  layer: ShapeLayerType;
  colors: ResolvedColors;
}

export function ShapeLayer({ layer, colors }: ShapeLayerProps) {
  const fillColor = layer.fill ? colors[layer.fill] : undefined;
  const strokeColor = layer.stroke ? colors[layer.stroke] : undefined;
  const strokeWidth = strokeColor ? (layer.strokeWidth ?? 1) : 0;

  const boxWidth = layer.width;
  const boxHeight =
    layer.shape === "line"
      ? Math.max(layer.height, strokeWidth, 1)
      : layer.height;
  const inset = strokeColor ? strokeWidth / 2 : 0;

  return (
    <div
      data-layer-id={layer.id}
      data-layer-type="shape"
      data-shape={layer.shape}
      data-fill-color={fillColor}
      data-stroke-color={strokeColor}
      style={{
        boxSizing: "border-box",
        width: `${boxWidth}px`,
        height: `${boxHeight}px`,
        opacity: layer.opacity,
        flexShrink: 0,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${boxWidth} ${boxHeight}`}
        width="100%"
        height="100%"
        style={{ display: "block" }}
      >
        {layer.shape === "rect" ? (
          <rect
            x={inset}
            y={inset}
            width={Math.max(0, boxWidth - inset * 2)}
            height={Math.max(0, boxHeight - inset * 2)}
            rx={layer.radius ?? 0}
            ry={layer.radius ?? 0}
            fill={fillColor ?? "none"}
            stroke={strokeColor ?? "none"}
            strokeWidth={strokeWidth}
          />
        ) : null}

        {layer.shape === "ellipse" ? (
          <ellipse
            cx={boxWidth / 2}
            cy={boxHeight / 2}
            rx={Math.max(0, boxWidth / 2 - inset)}
            ry={Math.max(0, boxHeight / 2 - inset)}
            fill={fillColor ?? "none"}
            stroke={strokeColor ?? "none"}
            strokeWidth={strokeWidth}
          />
        ) : null}

        {layer.shape === "line" ? (
          <line
            x1={0}
            y1={boxHeight / 2}
            x2={boxWidth}
            y2={boxHeight / 2}
            stroke={strokeColor ?? fillColor ?? "none"}
            strokeWidth={strokeWidth > 0 ? strokeWidth : 1}
          />
        ) : null}
      </svg>
    </div>
  );
}
