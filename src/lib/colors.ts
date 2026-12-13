import { DEFAULT_PAPER_SWATCH_COLORS } from "@/design-system/tokens";
import { resolveCard } from "./resolve-card";
import type {
  CardDesign,
  ColorRole,
  ColorRoleId,
  HexColor,
  Layer,
  ResolvedColors,
  Template,
} from "./template-schema";

/**
 * Standard role vocabulary templates should prefer so color customizations
 * carry over naturally when switching templates. Templates may also define
 * additional domain-specific roles (e.g. `highlight`).
 */
export const STANDARD_COLOR_ROLES = [
  "background",
  "foreground",
  "accent",
  "foregroundMuted",
  "surface",
  "accentSecondary",
] as const;

export const MAX_COLOR_LINK_DEPTH = 3;
export const CONTRAST_MIN_RATIO = 3;
export const DEFAULT_COLOR_SUGGESTIONS: readonly HexColor[] =
  DEFAULT_PAPER_SWATCH_COLORS;

export type ColorRoleState = "default" | "linked" | "custom";

export interface RoleUsageEntry {
  layerId: string;
  side: "front" | "back";
}

export type DormantUsageReason = "toggled off" | "empty text";

export interface DormantRoleUsageEntry {
  layerId: string;
  label: string;
  side: "front" | "back";
  reason: DormantUsageReason;
}

export interface ContrastIssue {
  layerId: string;
  side: "front" | "back";
  roleId: ColorRoleId;
  against: ColorRoleId;
  ratio: number;
}

/**
 * Normalizes a 3- or 6-digit hex string (with `#`, any case, optional outer
 * whitespace) to uppercase `#RRGGBB`, or returns `null` if invalid.
 */
export function normalizeHex(input: string): HexColor | null {
  const trimmed = input.trim();
  const shortMatch = trimmed.match(/^#([0-9a-fA-F]{3})$/);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].toUpperCase().split("");
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  const fullMatch = trimmed.match(/^#([0-9a-fA-F]{6})$/);
  if (fullMatch) {
    return `#${fullMatch[1].toUpperCase()}`;
  }

  return null;
}

/**
 * Compares two hex color strings after normalization. Returns `false` if either
 * input is not a valid `#RGB` or `#RRGGBB` hex color.
 */
export function isSameColor(a: string, b: string): boolean {
  const normA = normalizeHex(a);
  const normB = normalizeHex(b);
  return normA !== null && normB !== null && normA === normB;
}

const BLACK_HEX: HexColor = rgbToHex(0, 0, 0);

function hexToRgb(hex: HexColor): [number, number, number] {
  const normalized = normalizeHex(hex) ?? BLACK_HEX;
  const r = Number.parseInt(normalized.slice(1, 3), 16);
  const g = Number.parseInt(normalized.slice(3, 5), 16);
  const b = Number.parseInt(normalized.slice(5, 7), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): HexColor {
  const clampByte = (value: number) =>
    Math.min(255, Math.max(0, Math.round(value)));
  const toHex = (value: number) =>
    clampByte(value).toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function blendHex(
  targetHex: HexColor,
  overHex: HexColor,
  opacity: number
): HexColor {
  const clampedOpacity = Math.min(1, Math.max(0, opacity));
  if (clampedOpacity >= 1) {
    return normalizeHex(targetHex) ?? BLACK_HEX;
  }

  const [tr, tg, tb] = hexToRgb(targetHex);
  const [or, og, ob] = hexToRgb(overHex);

  return rgbToHex(
    tr * clampedOpacity + or * (1 - clampedOpacity),
    tg * clampedOpacity + og * (1 - clampedOpacity),
    tb * clampedOpacity + ob * (1 - clampedOpacity)
  );
}

function buildRoleMap(template: Template): Map<ColorRoleId, ColorRole> {
  const map = new Map<ColorRoleId, ColorRole>();
  for (const role of template.colors) {
    map.set(role.id, role);
  }
  return map;
}

/**
 * Resolves all declared template color roles to uppercase `#RRGGBB` hex
 * strings, applying custom overrides from `design.colors` (unlinking linked
 * roles when overridden) and resolving remaining linked roles with blending.
 * Keys in `design.colors` not declared by the template are ignored.
 */
export function resolveColors(
  template: Template,
  design?: Pick<CardDesign, "colors">
): ResolvedColors {
  const roleMap = buildRoleMap(template);
  const resolved: ResolvedColors = {};
  const visiting = new Set<string>();

  const resolveRole = (roleId: ColorRoleId): HexColor => {
    if (resolved[roleId] !== undefined) {
      return resolved[roleId];
    }

    const override = design?.colors?.[roleId];
    if (override !== undefined) {
      const normalizedOverride = normalizeHex(override);
      if (normalizedOverride !== null) {
        resolved[roleId] = normalizedOverride;
        return normalizedOverride;
      }
    }

    const role = roleMap.get(roleId);
    if (!role) {
      return BLACK_HEX;
    }

    if ("default" in role) {
      const value = normalizeHex(role.default) ?? BLACK_HEX;
      resolved[roleId] = value;
      return value;
    }

    if (visiting.has(roleId)) {
      return BLACK_HEX;
    }

    visiting.add(roleId);
    const targetColor = resolveRole(role.link.to);
    const opacity = role.link.opacity ?? 1;
    let finalColor = targetColor;
    if (opacity < 1) {
      const overRoleId = role.link.over ?? "background";
      const overColor = resolveRole(overRoleId);
      finalColor = blendHex(targetColor, overColor, opacity);
    }
    visiting.delete(roleId);

    resolved[roleId] = finalColor;
    return finalColor;
  };

  for (const role of template.colors) {
    resolveRole(role.id);
  }

  return resolved;
}

/**
 * Resolves a template's default palette with zero custom overrides applied.
 */
export function resolveDefaultColors(template: Template): ResolvedColors {
  return resolveColors(template, { colors: {} });
}

/**
 * Returns whether a declared role currently resolves from its `"default"`,
 * `"linked"`, or `"custom"` (overridden / unlinked) state.
 */
export function getRoleState(
  template: Template,
  design: Pick<CardDesign, "colors">,
  roleId: ColorRoleId
): ColorRoleState {
  const role = template.colors.find((item) => item.id === roleId);
  if (!role) {
    return "default";
  }

  const override = design.colors[roleId];
  const hasValidOverride =
    override !== undefined && normalizeHex(override) !== null;

  if (hasValidOverride) {
    return "custom";
  }

  return "link" in role ? "linked" : "default";
}

function isLayerVisibleForUsage(layer: Layer): boolean {
  if (!layer.visible) return false;
  if (layer.type === "text" && layer.content.trim().length === 0) return false;
  if (layer.type === "stack") {
    return layer.children.some(isLayerVisibleForUsage);
  }
  return true;
}

function getEffectiveDependencyRoles(
  template: Template,
  design: Pick<CardDesign, "colors">
): Map<ColorRoleId, Set<ColorRoleId>> {
  const roleMap = buildRoleMap(template);
  const depsMap = new Map<ColorRoleId, Set<ColorRoleId>>();

  const collectDeps = (
    roleId: ColorRoleId,
    visiting: Set<ColorRoleId>
  ): Set<ColorRoleId> => {
    const cached = depsMap.get(roleId);
    if (cached) return cached;

    const deps = new Set<ColorRoleId>([roleId]);
    const role = roleMap.get(roleId);
    if (!role || !("link" in role) || getRoleState(template, design, roleId) !== "linked") {
      depsMap.set(roleId, deps);
      return deps;
    }

    if (visiting.has(roleId)) {
      return deps;
    }

    visiting.add(roleId);
    for (const dep of collectDeps(role.link.to, visiting)) {
      deps.add(dep);
    }
    if ((role.link.opacity ?? 1) < 1 || role.link.over !== undefined) {
      const overId = role.link.over ?? "background";
      for (const dep of collectDeps(overId, visiting)) {
        deps.add(dep);
      }
    }
    visiting.delete(roleId);

    depsMap.set(roleId, deps);
    return deps;
  };

  for (const role of template.colors) {
    collectDeps(role.id, new Set());
  }

  return depsMap;
}

function getDirectLayerRoleIds(layer: Layer): ColorRoleId[] {
  switch (layer.type) {
    case "text":
      return [layer.color];
    case "artwork": {
      const roles: ColorRoleId[] = [];
      if (layer.tint !== undefined) {
        roles.push(layer.tint);
      }
      if (layer.tints !== undefined) {
        for (const roleId of Object.values(layer.tints)) {
          roles.push(roleId);
        }
      }
      return roles;
    }
    case "shape": {
      const roles: ColorRoleId[] = [];
      if (layer.fill !== undefined) {
        roles.push(layer.fill);
      }
      if (layer.stroke !== undefined) {
        roles.push(layer.stroke);
      }
      return roles;
    }
    case "qr":
    case "stack":
      // QR colors are excluded (handled on QR tab); stacks delegate to visible children
      return [];
  }
}

function collectLayerUsage(
  layers: Layer[],
  side: "front" | "back",
  targetRoleId: ColorRoleId,
  depsMap: Map<ColorRoleId, Set<ColorRoleId>>,
  seen: Set<string>,
  acc: RoleUsageEntry[]
): void {
  for (const layer of layers) {
    if (!isLayerVisibleForUsage(layer)) {
      continue;
    }

    if (layer.type === "stack") {
      collectLayerUsage(layer.children, side, targetRoleId, depsMap, seen, acc);
      continue;
    }

    const directRoles = getDirectLayerRoleIds(layer);
    const usesTarget = directRoles.some((directRoleId) => {
      if (directRoleId === targetRoleId) return true;
      return depsMap.get(directRoleId)?.has(targetRoleId) ?? false;
    });

    if (usesTarget) {
      const key = `${side}:${layer.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        acc.push({ layerId: layer.id, side });
      }
    }
  }
}

/**
 * Returns every visible layer across both sides that directly or transitively
 * depends on `roleId`. Excludes hidden layers, empty text layers, layers inside
 * hidden stacks, replaced custom-asset artwork tints, and QR layers.
 */
export function getRoleUsage(
  template: Template,
  design: CardDesign,
  roleId: ColorRoleId
): RoleUsageEntry[] {
  const resolved = resolveCard(template, design);
  const depsMap = getEffectiveDependencyRoles(template, design);
  const seen = new Set<string>();
  const usage: RoleUsageEntry[] = [];

  collectLayerUsage(
    resolved.sides.front.layers,
    "front",
    roleId,
    depsMap,
    seen,
    usage
  );
  collectLayerUsage(
    resolved.sides.back.layers,
    "back",
    roleId,
    depsMap,
    seen,
    usage
  );

  return usage;
}

function collectDormantLayerUsage(
  layers: Layer[],
  design: CardDesign,
  side: "front" | "back",
  targetRoleId: ColorRoleId,
  depsMap: Map<ColorRoleId, Set<ColorRoleId>>,
  ancestorHidden: boolean,
  seen: Set<string>,
  acc: DormantRoleUsageEntry[]
): void {
  for (const layer of layers) {
    const ownToggleVisible =
      layer.toggleable && design.visibility[layer.id] !== undefined
        ? (design.visibility[layer.id] as boolean)
        : layer.visible;
    const isToggledOff = ancestorHidden || !ownToggleVisible;

    if (layer.type === "stack") {
      collectDormantLayerUsage(
        layer.children,
        design,
        side,
        targetRoleId,
        depsMap,
        isToggledOff,
        seen,
        acc
      );
      continue;
    }

    if (layer.type === "qr") {
      continue;
    }

    const resolvedContent =
      layer.type === "text"
        ? (design.text[layer.id] ?? layer.content)
        : undefined;
    const isEmptyText =
      layer.type === "text" && (resolvedContent?.trim().length ?? 0) === 0;

    if (!isToggledOff && !isEmptyText) {
      continue;
    }

    // Replaced artwork no longer uses its template tint roles.
    if (layer.type === "artwork" && design.assets[layer.id] !== undefined) {
      continue;
    }

    const reason: DormantUsageReason = isToggledOff
      ? "toggled off"
      : "empty text";

    const directRoles = getDirectLayerRoleIds(layer);
    const usesTarget = directRoles.some((directRoleId) => {
      if (directRoleId === targetRoleId) return true;
      return depsMap.get(directRoleId)?.has(targetRoleId) ?? false;
    });

    if (usesTarget) {
      const key = `${side}:${layer.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        acc.push({
          layerId: layer.id,
          label: layer.label,
          side,
          reason,
        });
      }
    }
  }
}

/**
 * Returns every non-QR layer across both sides that references `roleId`
 * (directly or through active links) but is currently invisible, along with
 * why it is invisible (`"toggled off"` or `"empty text"`) and its layer label.
 */
export function getRoleDormantUsage(
  template: Template,
  design: CardDesign,
  roleId: ColorRoleId
): DormantRoleUsageEntry[] {
  const depsMap = getEffectiveDependencyRoles(template, design);
  const seen = new Set<string>();
  const dormant: DormantRoleUsageEntry[] = [];

  collectDormantLayerUsage(
    template.sides.front.layers,
    design,
    "front",
    roleId,
    depsMap,
    false,
    seen,
    dormant
  );
  collectDormantLayerUsage(
    template.sides.back.layers,
    design,
    "back",
    roleId,
    depsMap,
    false,
    seen,
    dormant
  );

  return dormant;
}

/**
 * Convenience helper returning `true` when `roleId` is referenced (directly or
 * through an active link chain) by any visible non-QR layer OR side background.
 */
export function isRoleUsed(
  template: Template,
  design: CardDesign,
  roleId: ColorRoleId
): boolean {
  if (getRoleUsage(template, design, roleId).length > 0) {
    return true;
  }

  const depsMap = getEffectiveDependencyRoles(template, design);
  const frontBg = template.sides.front.background;
  const backBg = template.sides.back.background;

  return (
    frontBg === roleId ||
    backBg === roleId ||
    (depsMap.get(frontBg)?.has(roleId) ?? false) ||
    (depsMap.get(backBg)?.has(roleId) ?? false)
  );
}

function linearizeChannel(channelByte: number): number {
  const srgb = channelByte / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Computes WCAG 2.1 relative luminance in `[0, 1]` for a `#RGB` or `#RRGGBB` color.
 */
export function getRelativeLuminance(hex: HexColor): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

/**
 * Computes WCAG 2.1 contrast ratio in `[1, 21]` between two hex colors.
 */
export function getContrastRatio(hexA: HexColor, hexB: HexColor): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function getContrastTargetRoles(layer: Layer): ColorRoleId[] {
  switch (layer.type) {
    case "text":
      return [layer.color];
    case "artwork": {
      const roles = new Set<ColorRoleId>();
      if (layer.tint !== undefined) {
        roles.add(layer.tint);
      }
      if (layer.tints !== undefined) {
        for (const roleId of Object.values(layer.tints)) {
          roles.add(roleId);
        }
      }
      return [...roles];
    }
    case "shape":
      return layer.fill !== undefined ? [layer.fill] : [];
    case "qr":
    case "stack":
      return [];
  }
}

function collectContrastIssues(
  layers: Layer[],
  side: "front" | "back",
  defaultAgainst: ColorRoleId,
  resolvedColors: ResolvedColors,
  threshold: number,
  issues: ContrastIssue[]
): void {
  for (const layer of layers) {
    if (!isLayerVisibleForUsage(layer) || layer.decorative === true) {
      continue;
    }

    const against = layer.contrastAgainst ?? defaultAgainst;
    if (layer.type === "stack") {
      collectContrastIssues(
        layer.children,
        side,
        against,
        resolvedColors,
        threshold,
        issues
      );
      continue;
    }

    const againstHex = resolvedColors[against];
    if (!againstHex) continue;

    for (const roleId of getContrastTargetRoles(layer)) {
      const fgHex = resolvedColors[roleId];
      if (!fgHex) continue;

      const ratio = getContrastRatio(fgHex, againstHex);
      if (ratio < threshold) {
        issues.push({
          layerId: layer.id,
          side,
          roleId,
          against,
          ratio,
        });
      }
    }
  }
}

/**
 * Checks every visible, non-decorative text layer, tinted artwork, and filled
 * shape across both sides against its `contrastAgainst` role (defaulting to
 * the side background) and returns issues below `threshold` (default 3:1).
 * QR layers and `decorative: true` layers are excluded.
 */
export function getContrastIssues(
  template: Template,
  design: CardDesign,
  threshold: number = CONTRAST_MIN_RATIO
): ContrastIssue[] {
  const resolved = resolveCard(template, design);
  const issues: ContrastIssue[] = [];

  collectContrastIssues(
    resolved.sides.front.layers,
    "front",
    resolved.sides.front.background,
    resolved.resolvedColors,
    threshold,
    issues
  );
  collectContrastIssues(
    resolved.sides.back.layers,
    "back",
    resolved.sides.back.background,
    resolved.resolvedColors,
    threshold,
    issues
  );

  return issues;
}

/** Maximum number of legibility toasts shown for one completed color pick. */
export const MAX_LEGIBILITY_TOASTS_PER_PICK = 2;

export interface TextLegibilityIssue {
  /** Color role of the text layer(s). */
  textRole: ColorRoleId;
  /** Role the text sits on (`contrastAgainst` or the side background). */
  against: ColorRoleId;
  /** Text layers sharing this (textRole, against) pair, as `side:layerId`. */
  layers: string[];
  /** Lowest contrast ratio among the grouped layers. */
  minRatio: number;
}

function collectTextLayerKeys(
  layers: Layer[],
  side: "front" | "back",
  acc: Set<string>
): void {
  for (const layer of layers) {
    if (layer.type === "text") {
      acc.add(`${side}:${layer.id}`);
    } else if (layer.type === "stack") {
      collectTextLayerKeys(layer.children, side, acc);
    }
  }
}

/**
 * Returns the TEXT legibility issues relevant to a completed pick of
 * `pickedRoleIds`, grouped by `(textRole, against)` pair in card order.
 *
 * An issue is relevant when a picked role is the text's color role or the role
 * it sits against, directly or through an active link (a linked role follows
 * its `link.to` target and, when blended, its `link.over` role). Artwork,
 * shapes, decorative layers, hidden layers, empty text, and QR are excluded.
 */
export function getTextLegibilityIssuesForPick(
  template: Template,
  design: CardDesign,
  pickedRoleIds: ColorRoleId | readonly ColorRoleId[]
): TextLegibilityIssue[] {
  const picked = new Set<ColorRoleId>(
    typeof pickedRoleIds === "string" ? [pickedRoleIds] : pickedRoleIds
  );
  if (picked.size === 0) return [];

  const depsMap = getEffectiveDependencyRoles(template, design);
  const involvesPick = (roleId: ColorRoleId): boolean => {
    const deps = depsMap.get(roleId) ?? new Set<ColorRoleId>([roleId]);
    for (const pickedId of picked) {
      if (deps.has(pickedId)) return true;
    }
    return false;
  };

  const textLayerKeys = new Set<string>();
  collectTextLayerKeys(template.sides.front.layers, "front", textLayerKeys);
  collectTextLayerKeys(template.sides.back.layers, "back", textLayerKeys);

  const groups = new Map<string, TextLegibilityIssue>();
  for (const issue of getContrastIssues(template, design)) {
    const layerKey = `${issue.side}:${issue.layerId}`;
    if (!textLayerKeys.has(layerKey)) continue;
    if (!involvesPick(issue.roleId) && !involvesPick(issue.against)) continue;

    const pairKey = `${issue.roleId}:${issue.against}`;
    const existing = groups.get(pairKey);
    if (existing) {
      existing.layers.push(layerKey);
      existing.minRatio = Math.min(existing.minRatio, issue.ratio);
    } else {
      groups.set(pairKey, {
        textRole: issue.roleId,
        against: issue.against,
        layers: [layerKey],
        minRatio: issue.ratio,
      });
    }
  }

  return [...groups.values()];
}

/**
 * Formats legibility issues into at most `max` single-string toast messages.
 * Up to `max` pairs render verbatim; when more pairs exist, `max - 1` pair
 * messages are followed by `"{N} more color pairs may be hard to read."`.
 */
export function formatTextLegibilityToasts(
  template: Template,
  issues: TextLegibilityIssue[],
  max: number = MAX_LEGIBILITY_TOASTS_PER_PICK
): string[] {
  if (issues.length === 0 || max <= 0) {
    return [];
  }

  const labelOf = (roleId: ColorRoleId) =>
    template.colors.find((role) => role.id === roleId)?.label ?? roleId;
  const formatPair = (issue: TextLegibilityIssue) =>
    `${labelOf(issue.textRole)} may be hard to read on ${labelOf(issue.against)}.`;

  if (issues.length <= max) {
    return issues.map(formatPair);
  }

  const shownCount = Math.max(0, max - 1);
  const remaining = issues.length - shownCount;
  return [
    ...issues.slice(0, shownCount).map(formatPair),
    `${remaining} more color pairs may be hard to read.`,
  ];
}

/**
 * Resolves all template color roles using the specified template palette.
 */
export function resolvePaletteColors(
  template: Template,
  paletteId: string
): ResolvedColors | null {
  const palette = template.palettes?.find((item) => item.id === paletteId);
  if (!palette) {
    return null;
  }
  return resolveColors(template, { colors: palette.colors });
}

/**
 * Returns the ID of the first template palette whose resolved colors equal
 * the current design's resolved colors across every declared role, or `null`.
 */
export function getActivePalette(
  template: Template,
  design: Pick<CardDesign, "colors">
): string | null {
  if (!template.palettes || template.palettes.length === 0) {
    return null;
  }

  const current = resolveColors(template, design);
  for (const palette of template.palettes) {
    const paletteResolved = resolveColors(template, { colors: palette.colors });
    const matchesAll = template.colors.every(
      (role) => current[role.id] === paletteResolved[role.id]
    );
    if (matchesAll) {
      return palette.id;
    }
  }

  return null;
}
