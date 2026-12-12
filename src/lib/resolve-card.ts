import { resolveColors } from "./colors";
import type {
  CardDesign,
  Layer,
  ResolvedColors,
  Side,
  Template,
  TopLevelLayer,
} from "./template-schema";

export type ResolvedCard = Template & {
  resolvedColors: ResolvedColors;
};

function resolveLayer<T extends Layer>(layer: T, design: CardDesign): T {
  const visible =
    layer.toggleable && design.visibility[layer.id] !== undefined
      ? (design.visibility[layer.id] as boolean)
      : layer.visible;

  switch (layer.type) {
    case "text": {
      const content =
        design.text[layer.id] !== undefined
          ? design.text[layer.id]
          : layer.content;
      const effectiveVisible = visible && content.trim().length > 0;
      return {
        ...layer,
        visible: effectiveVisible,
        content,
      };
    }

    case "artwork": {
      const customAsset = design.assets[layer.id];
      if (customAsset === undefined) {
        return {
          ...layer,
          visible,
        };
      }

      const box = layer.replaceable?.box;
      const resolvedArtwork = {
        ...layer,
        visible,
        src: customAsset,
        tint: undefined,
        tints: undefined,
        ...(box ? { width: box.width, height: box.height } : {}),
      };

      if ("position" in layer && box) {
        return {
          ...resolvedArtwork,
          position: {
            ...(layer as TopLevelLayer).position,
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height,
            anchor: "top-left" as const,
          },
        } as T;
      }

      return resolvedArtwork as T;
    }

    case "shape":
    case "qr": {
      if (layer.type === "shape") {
        return {
          ...layer,
          visible,
        };
      }
      const value = design.qrValue !== undefined ? design.qrValue : layer.value;
      return {
        ...layer,
        visible,
        value,
      };
    }

    case "stack": {
      return {
        ...layer,
        visible,
        children: layer.children.map((child) => resolveLayer(child, design)),
      };
    }
  }
}

function resolveSide(side: Side, design: CardDesign): Side {
  return {
    ...side,
    layers: side.layers.map((layer) => resolveLayer(layer, design)),
  };
}

/**
 * Merges user design overrides into a template without mutating either input,
 * resolving all template color roles (including linked blends) into plain hex.
 * A design with no overrides returns the template defaults.
 */
export function resolveCard(
  template: Template,
  design: CardDesign
): ResolvedCard {
  return {
    ...template,
    resolvedColors: resolveColors(template, design),
    sides: {
      front: resolveSide(template.sides.front, design),
      back: resolveSide(template.sides.back, design),
    },
  };
}
