import {
  TemplateSchema,
  type Layer,
  type Template,
  type TextLayer,
} from "@/lib/template-schema";
import { fixtureColorsTemplate } from "./fixtures/fixture-colors";
import { moverr01Template } from "./moverr-01";

export const templates: readonly Template[] =
  process.env.NODE_ENV === "development"
    ? [moverr01Template, fixtureColorsTemplate]
    : [moverr01Template];
export const DEFAULT_TEMPLATE_ID = moverr01Template.id;

if (process.env.NODE_ENV !== "production") {
  for (const template of templates) {
    const parsed = TemplateSchema.safeParse(template);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      throw new Error(
        `Invalid Cardis template "${template?.id ?? "unknown"}": ${issues}`
      );
    }
  }
}

export function getTemplate(id: string): Template | undefined {
  return templates.find((template) => template.id === id);
}

export interface TemplateTextField {
  layer: TextLayer;
  side: "front" | "back";
}

function collectTextLayers(
  layers: Layer[],
  side: "front" | "back",
  acc: TemplateTextField[]
): void {
  for (const layer of layers) {
    if (layer.type === "text") {
      acc.push({ layer, side });
    } else if (layer.type === "stack") {
      collectTextLayers(layer.children, side, acc);
    }
  }
}

export function getTemplateTextFields(template: Template): TemplateTextField[] {
  const fields: TemplateTextField[] = [];
  collectTextLayers(template.sides.front.layers, "front", fields);
  collectTextLayers(template.sides.back.layers, "back", fields);
  return fields;
}

function searchLayers(layers: Layer[], layerId: string): Layer | undefined {
  for (const layer of layers) {
    if (layer.id === layerId) {
      return layer;
    }
    if (layer.type === "stack") {
      const found = searchLayers(layer.children, layerId);
      if (found) return found;
    }
  }
  return undefined;
}

export function findTemplateLayer(
  template: Template,
  layerId: string
): Layer | undefined {
  return (
    searchLayers(template.sides.front.layers, layerId) ??
    searchLayers(template.sides.back.layers, layerId)
  );
}
