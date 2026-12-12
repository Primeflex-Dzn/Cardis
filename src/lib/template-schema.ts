import { z } from "zod";

export const ColorRoleIdSchema = z.string().min(1);
export type ColorRoleId = z.infer<typeof ColorRoleIdSchema>;

export const HexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, {
    message: "Must be a valid #RGB or #RRGGBB hex color",
  });
export type HexColor = z.infer<typeof HexColorSchema>;

export type ResolvedColors = Record<string, HexColor>;

export const ColorRoleLinkSchema = z.object({
  to: ColorRoleIdSchema,
  opacity: z.number().min(0).max(1).optional(),
  over: ColorRoleIdSchema.optional(),
});
export type ColorRoleLink = z.infer<typeof ColorRoleLinkSchema>;

export const IndependentColorRoleSchema = z
  .object({
    id: ColorRoleIdSchema,
    label: z.string().min(1),
    group: z.string().min(1).optional(),
    default: HexColorSchema,
    suggestions: z.array(HexColorSchema).max(5).optional(),
  })
  .strict();

export const LinkedColorRoleSchema = z
  .object({
    id: ColorRoleIdSchema,
    label: z.string().min(1),
    group: z.string().min(1).optional(),
    link: ColorRoleLinkSchema,
    suggestions: z.array(HexColorSchema).max(5).optional(),
  })
  .strict();

export const ColorRoleSchema = z.union([
  IndependentColorRoleSchema,
  LinkedColorRoleSchema,
]);
export type ColorRole = z.infer<typeof ColorRoleSchema>;

export const AnchorSchema = z.enum([
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
]);
export type Anchor = z.infer<typeof AnchorSchema>;

export const PositionSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  anchor: AnchorSchema,
});
export type Position = z.infer<typeof PositionSchema>;

export const BoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
});
export type Box = z.infer<typeof BoxSchema>;

export const ReplaceableSchema = z.object({
  fit: z.enum(["contain", "cover"]),
  box: BoxSchema.optional(),
});
export type Replaceable = z.infer<typeof ReplaceableSchema>;

const baseLayerFields = {
  id: z.string().min(1),
  label: z.string().min(1),
  visible: z.boolean(),
  toggleable: z.boolean(),
  decorative: z.boolean().optional(),
  contrastAgainst: ColorRoleIdSchema.optional(),
};

export const TextLayerSchema = z.object({
  ...baseLayerFields,
  type: z.literal("text"),
  content: z.string(),
  fontFamily: z.string(),
  fontWeight: z.number(),
  fontSize: z.number().positive(),
  lineHeight: z.number().positive(),
  letterSpacing: z.number(),
  align: z.enum(["left", "center", "right"]),
  color: ColorRoleIdSchema,
  overflow: z.enum(["wrap", "shrink"]),
  maxWidth: z.number().positive().optional(),
  minFontSize: z.number().positive().optional(),
  maxLength: z.number().int().positive().optional(),
  maxLines: z.number().int().positive().optional(),
});
export type TextLayer = z.infer<typeof TextLayerSchema>;

export const ArtworkLayerSchema = z.object({
  ...baseLayerFields,
  type: z.literal("artwork"),
  src: z.string().min(1),
  width: z.number().positive(),
  height: z.number().positive(),
  tint: ColorRoleIdSchema.optional(),
  tints: z.record(z.string().min(1), ColorRoleIdSchema).optional(),
  replaceable: ReplaceableSchema.optional(),
});
export type ArtworkLayer = z.infer<typeof ArtworkLayerSchema>;

export const ShapeLayerSchema = z.object({
  ...baseLayerFields,
  type: z.literal("shape"),
  shape: z.enum(["rect", "ellipse", "line"]),
  width: z.number().positive(),
  height: z.number().min(0),
  fill: ColorRoleIdSchema.optional(),
  stroke: ColorRoleIdSchema.optional(),
  strokeWidth: z.number().min(0).optional(),
  radius: z.number().min(0).optional(),
  opacity: z.number().min(0).max(1).optional(),
});
export type ShapeLayer = z.infer<typeof ShapeLayerSchema>;

export const QrLayerSchema = z.object({
  ...baseLayerFields,
  type: z.literal("qr"),
  value: z.string(),
  size: z.number().positive(),
  foreground: ColorRoleIdSchema,
  background: z.union([z.literal("transparent"), ColorRoleIdSchema]),
  margin: z.number().min(0),
});
export type QrLayer = z.infer<typeof QrLayerSchema>;

export type StackDirection = "row" | "column";
export type StackAlign = "start" | "center" | "end";
export type StackJustify = "start" | "between" | "end";

export interface StackLayer {
  id: string;
  label: string;
  visible: boolean;
  toggleable: boolean;
  decorative?: boolean;
  contrastAgainst?: ColorRoleId;
  type: "stack";
  direction: StackDirection;
  gap: number;
  align: StackAlign;
  justify: StackJustify;
  children: Layer[];
}

export type Layer = TextLayer | ArtworkLayer | ShapeLayer | QrLayer | StackLayer;

export const StackLayerSchema: z.ZodType<StackLayer> = z.object({
  ...baseLayerFields,
  type: z.literal("stack"),
  direction: z.enum(["row", "column"]),
  gap: z.number().min(0),
  align: z.enum(["start", "center", "end"]),
  justify: z.enum(["start", "between", "end"]),
  children: z.lazy(() => z.array(LayerSchema)),
});

export const LayerSchema: z.ZodType<Layer> = z.discriminatedUnion("type", [
  TextLayerSchema,
  ArtworkLayerSchema,
  ShapeLayerSchema,
  QrLayerSchema,
  StackLayerSchema as z.ZodObject<{
    type: z.ZodLiteral<"stack">;
  }> &
    typeof StackLayerSchema,
]);

export type TopLevelLayer = Layer & { position: Position };

export const TopLevelLayerSchema: z.ZodType<TopLevelLayer> = z.union([
  TextLayerSchema.extend({ position: PositionSchema }),
  ArtworkLayerSchema.extend({ position: PositionSchema }),
  ShapeLayerSchema.extend({ position: PositionSchema }),
  QrLayerSchema.extend({ position: PositionSchema }),
  z.object({
    ...baseLayerFields,
    type: z.literal("stack"),
    direction: z.enum(["row", "column"]),
    gap: z.number().min(0),
    align: z.enum(["start", "center", "end"]),
    justify: z.enum(["start", "between", "end"]),
    children: z.lazy(() => z.array(LayerSchema)),
    position: PositionSchema,
  }),
]);

export const SideSchema = z.object({
  background: ColorRoleIdSchema,
  layers: z.array(TopLevelLayerSchema),
});
export type Side = z.infer<typeof SideSchema>;

export const TemplatePaletteSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  colors: z.record(ColorRoleIdSchema, HexColorSchema),
});
export type TemplatePalette = z.infer<typeof TemplatePaletteSchema>;

const MAX_COLOR_LINK_DEPTH = 3;

function validateLayerRoleRefs(
  layers: Layer[],
  roleIds: Set<string>,
  pathPrefix: (string | number)[],
  ctx: z.RefinementCtx
): void {
  layers.forEach((layer, idx) => {
    const layerPath = [...pathPrefix, idx];
    if (layer.contrastAgainst !== undefined && !roleIds.has(layer.contrastAgainst)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [...layerPath, "contrastAgainst"],
        message: `Layer "${layer.id}" contrastAgainst references undeclared color role "${layer.contrastAgainst}"`,
      });
    }
    switch (layer.type) {
      case "text":
        if (!roleIds.has(layer.color)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "color"],
            message: `Text layer "${layer.id}" references undeclared color role "${layer.color}"`,
          });
        }
        break;
      case "artwork":
        if (layer.tint !== undefined && !roleIds.has(layer.tint)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "tint"],
            message: `Artwork layer "${layer.id}" references undeclared color role "${layer.tint}"`,
          });
        }
        if (layer.tints !== undefined) {
          for (const [slotName, roleId] of Object.entries(layer.tints)) {
            if (!roleIds.has(roleId)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: [...layerPath, "tints", slotName],
                message: `Artwork layer "${layer.id}" slot "${slotName}" references undeclared color role "${roleId}"`,
              });
            }
          }
        }
        break;
      case "shape":
        if (layer.shape !== "line" && layer.height <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "height"],
            message: `Shape "${layer.id}" of type "${layer.shape}" must have height > 0`,
          });
        }
        if (layer.shape !== "rect" && layer.radius !== undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "radius"],
            message: `Shape "${layer.id}" only supports radius when shape is "rect"`,
          });
        }
        if (layer.fill !== undefined && !roleIds.has(layer.fill)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "fill"],
            message: `Shape layer "${layer.id}" fill references undeclared color role "${layer.fill}"`,
          });
        }
        if (layer.stroke !== undefined && !roleIds.has(layer.stroke)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "stroke"],
            message: `Shape layer "${layer.id}" stroke references undeclared color role "${layer.stroke}"`,
          });
        }
        break;
      case "qr":
        if (!roleIds.has(layer.foreground)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "foreground"],
            message: `QR layer "${layer.id}" references undeclared foreground role "${layer.foreground}"`,
          });
        }
        if (layer.background !== "transparent" && !roleIds.has(layer.background)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [...layerPath, "background"],
            message: `QR layer "${layer.id}" references undeclared background role "${layer.background}"`,
          });
        }
        break;
      case "stack":
        validateLayerRoleRefs(
          layer.children,
          roleIds,
          [...layerPath, "children"],
          ctx
        );
        break;
    }
  });
}

export const TemplateSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    version: z.literal(1),
    size: z.object({
      width: z.number().positive(),
      height: z.number().positive(),
    }),
    cornerRadius: z.number().min(0),
    colors: z.array(ColorRoleSchema).min(1),
    palettes: z.array(TemplatePaletteSchema).optional(),
    sides: z.object({
      front: SideSchema,
      back: SideSchema,
    }),
  })
  .superRefine((template, ctx) => {
    const roleMap = new Map<string, ColorRole>();
    const roleIndexMap = new Map<string, number>();

    template.colors.forEach((role, idx) => {
      if (roleMap.has(role.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["colors", idx, "id"],
          message: `Duplicate color role id "${role.id}"`,
        });
        return;
      }
      roleMap.set(role.id, role);
      roleIndexMap.set(role.id, idx);
    });

    const roleIds = new Set(roleMap.keys());

    // Validate link targets, cycles, and depth
    const visiting = new Set<string>();
    const depthCache = new Map<string, number>();
    const cycleReported = new Set<string>();
    const depthReported = new Set<string>();

    const getDepth = (roleId: string): number => {
      if (depthCache.has(roleId)) {
        return depthCache.get(roleId)!;
      }
      const role = roleMap.get(roleId);
      if (!role || "default" in role) {
        depthCache.set(roleId, 0);
        return 0;
      }

      if (visiting.has(roleId)) {
        if (!cycleReported.has(roleId)) {
          cycleReported.add(roleId);
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["colors", roleIndexMap.get(roleId) ?? 0, "link"],
            message: `Color role "${roleId}" has a cyclic link`,
          });
        }
        return Infinity;
      }

      visiting.add(roleId);
      const roleIdx = roleIndexMap.get(roleId) ?? 0;
      let maxChildDepth = 0;

      if (!roleMap.has(role.link.to)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["colors", roleIdx, "link", "to"],
          message: `Color role "${roleId}" links to undeclared role "${role.link.to}"`,
        });
      } else {
        const toDepth = getDepth(role.link.to);
        if (toDepth === Infinity) {
          visiting.delete(roleId);
          return Infinity;
        }
        maxChildDepth = Math.max(maxChildDepth, toDepth);
      }

      const opacity = role.link.opacity ?? 1;
      const needsOver = opacity < 1 || role.link.over !== undefined;
      if (needsOver) {
        const overRoleId = role.link.over ?? "background";
        if (!roleMap.has(overRoleId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["colors", roleIdx, "link", "over"],
            message: `Color role "${roleId}" blends over undeclared role "${overRoleId}"`,
          });
        } else {
          const overDepth = getDepth(overRoleId);
          if (overDepth === Infinity) {
            visiting.delete(roleId);
            return Infinity;
          }
          maxChildDepth = Math.max(maxChildDepth, overDepth);
        }
      }

      visiting.delete(roleId);
      const depth = 1 + maxChildDepth;
      depthCache.set(roleId, depth);

      if (depth > MAX_COLOR_LINK_DEPTH && !depthReported.has(roleId)) {
        depthReported.add(roleId);
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["colors", roleIdx, "link"],
          message: `Color role "${roleId}" exceeds max link depth of ${MAX_COLOR_LINK_DEPTH} (depth ${depth})`,
        });
      }

      return depth;
    };

    for (const role of template.colors) {
      if ("link" in role) {
        getDepth(role.id);
      }
    }

    for (const sideName of ["front", "back"] as const) {
      const side = template.sides[sideName];
      if (!roleIds.has(side.background)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["sides", sideName, "background"],
          message: `${sideName} side references undeclared background role "${side.background}"`,
        });
      }
      validateLayerRoleRefs(
        side.layers,
        roleIds,
        ["sides", sideName, "layers"],
        ctx
      );
    }

    if (template.palettes !== undefined) {
      const paletteIds = new Set<string>();
      const independentRoleIds = template.colors
        .filter((role) => "default" in role)
        .map((role) => role.id);

      template.palettes.forEach((palette, pIdx) => {
        if (paletteIds.has(palette.id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["palettes", pIdx, "id"],
            message: `Duplicate palette id "${palette.id}"`,
          });
        } else {
          paletteIds.add(palette.id);
        }

        for (const roleId of Object.keys(palette.colors)) {
          if (!roleIds.has(roleId)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["palettes", pIdx, "colors", roleId],
              message: `Palette "${palette.id}" references undeclared color role "${roleId}"`,
            });
          }
        }

        for (const reqRoleId of independentRoleIds) {
          if (palette.colors[reqRoleId] === undefined) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["palettes", pIdx, "colors", reqRoleId],
              message: `Palette "${palette.id}" must define independent role "${reqRoleId}"`,
            });
          }
        }
      });
    }
  });
export type Template = z.infer<typeof TemplateSchema>;

export const CardDesignSchema = z.object({
  templateId: z.string().min(1),
  text: z.record(z.string(), z.string()),
  colors: z.record(z.string(), HexColorSchema),
  visibility: z.record(z.string(), z.boolean()),
  assets: z.record(z.string(), z.string()),
  qrValue: z.string().optional(),
});

export interface CardDesign {
  templateId: string;
  text: Record<string, string>;
  colors: Partial<Record<ColorRoleId, HexColor>>;
  visibility: Partial<Record<string, boolean>>;
  assets: Partial<Record<string, string>>;
  qrValue?: string;
}
