"use client";

import { useMemo } from "react";
import QRCode from "qrcode";
import type { QrLayer as QrLayerType, TemplateColors } from "@/lib/template-schema";

function buildQrSvgPath(
  data: Uint8Array,
  size: number,
  margin: number
): string {
  let path = "";
  let moveBy = 0;
  let newRow = false;
  let lineLength = 0;

  for (let i = 0; i < data.length; i += 1) {
    const col = Math.floor(i % size);
    const row = Math.floor(i / size);

    if (col === 0 && !newRow) {
      newRow = true;
    }

    if (data[i]) {
      lineLength += 1;

      if (!(i > 0 && col > 0 && data[i - 1])) {
        path += newRow
          ? `M${col + margin} ${0.5 + row + margin}`
          : `m${moveBy} 0`;
        moveBy = 0;
        newRow = false;
      }

      if (!(col + 1 < size && data[i + 1])) {
        path += `h${lineLength}`;
        lineLength = 0;
      }
    } else {
      moveBy += 1;
    }
  }

  return path;
}

interface QrLayerProps {
  layer: QrLayerType;
  colors: TemplateColors;
}

export function QrLayer({ layer, colors }: QrLayerProps) {
  const fgColor = colors[layer.foreground].default;
  const bgColor =
    layer.background === "transparent"
      ? null
      : colors[layer.background].default;

  const qrData = useMemo(() => {
    try {
      const symbol = QRCode.create(layer.value || " ", {
        errorCorrectionLevel: "M",
      });
      const size = symbol.modules.size;
      const total = size + layer.margin * 2;
      const pathData = buildQrSvgPath(symbol.modules.data, size, layer.margin);
      return { total, pathData };
    } catch {
      return null;
    }
  }, [layer.margin, layer.value]);

  return (
    <div
      data-layer-id={layer.id}
      data-layer-type="qr"
      data-qr-ready={qrData !== null ? "true" : "false"}
      style={{
        boxSizing: "border-box",
        width: `${layer.size}px`,
        height: `${layer.size}px`,
        flexShrink: 0,
      }}
    >
      {qrData ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${qrData.total} ${qrData.total}`}
          width="100%"
          height="100%"
          shapeRendering="crispEdges"
          style={{ display: "block" }}
        >
          {bgColor ? (
            <rect width={qrData.total} height={qrData.total} fill={bgColor} />
          ) : null}
          <path fill="none" stroke={fgColor} d={qrData.pathData} />
        </svg>
      ) : null}
    </div>
  );
}
