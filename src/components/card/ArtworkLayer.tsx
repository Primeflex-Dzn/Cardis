"use client";

import { useEffect, useState } from "react";
import type {
  ArtworkLayer as ArtworkLayerType,
  TemplateColors,
} from "@/lib/template-schema";

const svgCache = new Map<string, string>();
const svgInFlight = new Map<string, Promise<string>>();

function normalizeSvg(raw: string): string {
  const withoutDecl = raw.replace(/<\?xml[\s\S]*?\?>/gi, "").trim();
  return withoutDecl.replace(/<svg\b([^>]*)>/i, (_match, attrs: string) => {
    const cleaned = attrs
      .replace(/\swidth="[^"]*"/gi, "")
      .replace(/\sheight="[^"]*"/gi, "");
    return `<svg${cleaned} width="100%" height="100%" style="display:block">`;
  });
}

function loadSvg(src: string): Promise<string> {
  const cached = svgCache.get(src);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }
  const existing = svgInFlight.get(src);
  if (existing) {
    return existing;
  }
  const promise = fetch(src)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load SVG: ${src} (${res.status})`);
      }
      return res.text();
    })
    .then((text) => {
      const normalized = normalizeSvg(text);
      svgCache.set(src, normalized);
      svgInFlight.delete(src);
      return normalized;
    })
    .catch((err) => {
      svgInFlight.delete(src);
      throw err;
    });

  svgInFlight.set(src, promise);
  return promise;
}

interface ArtworkLayerProps {
  layer: ArtworkLayerType;
  colors: TemplateColors;
}

export function ArtworkLayer({ layer, colors }: ArtworkLayerProps) {
  const isTinted = layer.tint !== undefined;
  const [svgMarkup, setSvgMarkup] = useState<string | null>(() =>
    isTinted ? (svgCache.get(layer.src) ?? null) : null
  );

  useEffect(() => {
    if (!isTinted) return;

    let cancelled = false;
    loadSvg(layer.src)
      .then((markup) => {
        if (!cancelled) {
          setSvgMarkup(markup);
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
  }, [isTinted, layer.src]);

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
