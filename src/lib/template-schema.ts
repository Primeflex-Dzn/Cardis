import { z } from "zod";

export const ColorTokenNameSchema = z.enum([
  "background",
  "accent",
  "foreground",
]);
export type ColorTokenName = z.infer<typeof ColorTokenNameSchema>;

export const HexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, {
    message: "Must be a valid hex color",
  });
export type HexColor = z.infer<typeof HexColorSchema>;

export const ColorTokenSchema = z.object({
  label: z.string(),
  default: HexColorSchema,
});
export type ColorToken = z.infer<typeof ColorTokenSchema>;

export const TemplateColorsSchema = z.object({
  background: ColorTokenSchema,
  accent: ColorTokenSchema,
  foreground: ColorTokenSchema,
});
export type TemplateColors = z.infer<typeof TemplateColorsSchema>;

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
  color: ColorTokenNameSchema,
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
  tint: ColorTokenNameSchema.optional(),
  replaceable: ReplaceableSchema.optional(),
});
export type ArtworkLayer = z.infer<typeof ArtworkLayerSchema>;

export const QrLayerSchema = z.object({
  ...baseLayerFields,
  type: z.literal("qr"),
  value: z.string(),
  size: z.number().positive(),
  foreground: ColorTokenNameSchema,
  background: z.union([ColorTokenNameSchema, z.literal("transparent")]),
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
  type: "stack";
  direction: StackDirection;
  gap: number;
  align: StackAlign;
  justify: StackJustify;
  children: Layer[];
}

export type Layer = TextLayer | ArtworkLayer | QrLayer | StackLayer;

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
  background: ColorTokenNameSchema,
  layers: z.array(TopLevelLayerSchema),
});
export type Side = z.infer<typeof SideSchema>;

export const TemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.literal(1),
  size: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  cornerRadius: z.number().min(0),
  colors: TemplateColorsSchema,
  sides: z.object({
    front: SideSchema,
    back: SideSchema,
  }),
});
export type Template = z.infer<typeof TemplateSchema>;

export const CardDesignSchema = z.object({
  templateId: z.string().min(1),
  text: z.record(z.string(), z.string()),
  colors: z.object({
    background: HexColorSchema.optional(),
    accent: HexColorSchema.optional(),
    foreground: HexColorSchema.optional(),
  }),
  visibility: z.record(z.string(), z.boolean()),
  assets: z.record(z.string(), z.string()),
  qrValue: z.string().optional(),
});

export interface CardDesign {
  templateId: string;
  text: Record<string, string>;
  colors: Partial<Record<ColorTokenName, HexColor>>;
  visibility: Partial<Record<string, boolean>>;
  assets: Partial<Record<string, string>>;
  qrValue?: string;
}
