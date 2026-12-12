"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { QrLayer as QrLayerType, TemplateColors } from "@/lib/template-schema";

interface QrLayerProps {
  layer: QrLayerType;
  colors: TemplateColors;
}

export function QrLayer({ layer, colors }: QrLayerProps) {
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);

  const fgColor = colors[layer.foreground].default;
  const bgColor =
    layer.background === "transparent"
      ? "#00000000"
      : colors[layer.background].default;

  useEffect(() => {
    let cancelled = false;

    QRCode.toString(layer.value || " ", {
      type: "svg",
      margin: layer.margin,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((svg) => {
        if (!cancelled) {
          const sized = svg.replace(
            /<svg\b([^>]*)>/i,
            '<svg$1 width="100%" height="100%" style="display:block">'
          );
          setSvgMarkup(sized);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSvgMarkup(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bgColor, fgColor, layer.margin, layer.value]);

  return (
    <div
      data-layer-id={layer.id}
      data-layer-type="qr"
      data-qr-ready={svgMarkup !== null ? "true" : "false"}
      style={{
        boxSizing: "border-box",
        width: `${layer.size}px`,
        height: `${layer.size}px`,
        flexShrink: 0,
      }}
    >
      {svgMarkup ? (
        <div
          style={{ width: "100%", height: "100%" }}
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : null}
    </div>
  );
}
