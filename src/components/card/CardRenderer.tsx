"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { resolveCard } from "@/lib/resolve-card";
import type {
  CardDesign,
  Position,
  Template,
  TopLevelLayer,
} from "@/lib/template-schema";
import { ArtworkLayer } from "./ArtworkLayer";
import { QrLayer } from "./QrLayer";
import { hasVisibleContent, StackLayer } from "./StackLayer";
import { TextLayer } from "./TextLayer";

function getAnchoredPositionStyle(position: Position): CSSProperties {
  const style: CSSProperties = {
    position: "absolute",
    boxSizing: "border-box",
  };

  if (position.anchor === "top-left" || position.anchor === "top-right") {
    style.top = `${position.y}px`;
  } else {
    style.bottom = `${position.y}px`;
  }

  if (position.anchor === "top-left" || position.anchor === "bottom-left") {
    style.left = `${position.x}px`;
  } else {
    style.right = `${position.x}px`;
  }

  if (position.width !== undefined) {
    style.width = `${position.width}px`;
  }
  if (position.height !== undefined) {
    style.height = `${position.height}px`;
  }

  return style;
}

function renderTopLevelLayer(layer: TopLevelLayer, template: Template) {
  if (!hasVisibleContent(layer)) {
    return null;
  }

  const posStyle = getAnchoredPositionStyle(layer.position);

  switch (layer.type) {
    case "text":
      return (
        <div key={layer.id} style={posStyle}>
          <TextLayer layer={layer} colors={template.colors} />
        </div>
      );
    case "artwork":
      return (
        <div key={layer.id} style={posStyle}>
          <ArtworkLayer layer={layer} colors={template.colors} />
        </div>
      );
    case "qr":
      return (
        <div key={layer.id} style={posStyle}>
          <QrLayer layer={layer} colors={template.colors} />
        </div>
      );
    case "stack":
      return (
        <div key={layer.id} style={posStyle}>
          <StackLayer
            layer={layer}
            colors={template.colors}
            width={layer.position.width}
            height={layer.position.height}
          />
        </div>
      );
  }
}

export interface CardRendererProps {
  template: Template;
  design: CardDesign;
  side: "front" | "back";
  variant?: "native" | "scaled";
}

export function CardRenderer({
  template,
  design,
  side,
  variant = "native",
}: CardRendererProps) {
  const resolved = resolveCard(template, design);
  const sideSpec = resolved.sides[side];
  const backgroundColor = resolved.colors[sideSpec.background].default;

  return (
    <div
      data-card-side={side}
      data-card-variant={variant}
      style={{
        position: "relative",
        width: `${resolved.size.width}px`,
        height: `${resolved.size.height}px`,
        borderRadius: `${resolved.cornerRadius}px`,
        backgroundColor,
        overflow: "hidden",
        boxSizing: "border-box",
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
      }}
    >
      {sideSpec.layers.map((layer) => renderTopLevelLayer(layer, resolved))}
    </div>
  );
}

export interface ScaledCardProps {
  template: Template;
  design: CardDesign;
  side: "front" | "back";
  className?: string;
}

export function ScaledCard({
  template,
  design,
  side,
  className,
}: ScaledCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / template.size.width);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);

    return () => observer.disconnect();
  }, [template.size.width]);

  return (
    <div
      ref={containerRef}
      data-scaled-card-side={side}
      className={className}
      style={{
        width: "100%",
        height: `${template.size.height * scale}px`,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          width: `${template.size.width}px`,
          height: `${template.size.height}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <CardRenderer
          template={template}
          design={design}
          side={side}
          variant="scaled"
        />
      </div>
    </div>
  );
}
