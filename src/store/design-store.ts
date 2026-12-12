import { create } from "zustand";
import { normalizeHex, resolveColors } from "@/lib/colors";
import { clearDesign, loadDesign, saveDesign } from "@/lib/design-storage";
import type { CardDesign, ColorRoleId, HexColor } from "@/lib/template-schema";
import {
  DEFAULT_TEMPLATE_ID,
  findTemplateLayer,
  getTemplate,
} from "@/templates";

export type CardSide = "front" | "back";
export type SaveStatus = "idle" | "saving" | "saved";

export interface DesignStore {
  templateId: string;
  design: CardDesign;
  activeSide: CardSide;
  saveStatus: SaveStatus;
  setText: (layerId: string, value: string) => void;
  resetText: (layerId: string) => void;
  setVisibility: (layerId: string, visible: boolean) => void;
  setColor: (roleId: ColorRoleId, hex: string) => void;
  resetColor: (roleId: ColorRoleId) => void;
  resetAllColors: () => void;
  applyPalette: (paletteId: string) => void;
  setTemplate: (templateId: string) => void;
  setActiveSide: (side: CardSide) => void;
  hydrate: () => Promise<void>;
  resetDesign: () => Promise<void>;
}

const AUTOSAVE_DELAY_MS = 400;

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let saveSequence = 0;
let hasLocalMutation = false;

function createEmptyDesign(templateId: string): CardDesign {
  return {
    templateId,
    text: {},
    colors: {},
    visibility: {},
    assets: {},
  };
}

function normalizeLoadedDesign(
  templateId: string,
  loaded: CardDesign
): CardDesign {
  const template = getTemplate(templateId);
  if (!template) {
    return loaded;
  }

  const nextText: Record<string, string> = {};
  for (const [layerId, value] of Object.entries(loaded.text)) {
    const layer = findTemplateLayer(template, layerId);
    if (!layer || layer.type !== "text" || value !== layer.content) {
      nextText[layerId] = value;
    }
  }

  const nextVisibility: Partial<Record<string, boolean>> = {};
  for (const [layerId, visible] of Object.entries(loaded.visibility)) {
    if (visible === undefined) continue;
    const layer = findTemplateLayer(template, layerId);
    if (!layer || visible !== layer.visible) {
      nextVisibility[layerId] = visible;
    }
  }

  // Keep undeclared role keys untouched so switching templates preserves them.
  const nextColors: Partial<Record<ColorRoleId, HexColor>> = {};
  for (const [roleId, rawHex] of Object.entries(loaded.colors)) {
    if (rawHex === undefined) continue;
    const role = template.colors.find((item) => item.id === roleId);
    if (!role) {
      nextColors[roleId] = rawHex;
      continue;
    }
    const normalized = normalizeHex(rawHex);
    if (normalized === null) continue;
    if ("default" in role) {
      const defaultHex = normalizeHex(role.default);
      if (normalized === defaultHex) continue;
    }
    nextColors[roleId] = normalized;
  }

  return {
    ...loaded,
    text: nextText,
    colors: nextColors,
    visibility: nextVisibility,
  };
}

function scheduleAutosave(
  getState: () => DesignStore,
  setState: (partial: Partial<DesignStore>) => void
): void {
  if (saveTimer !== null) {
    clearTimeout(saveTimer);
  }

  saveSequence += 1;
  const currentSequence = saveSequence;
  setState({ saveStatus: "saving" });

  saveTimer = setTimeout(() => {
    saveTimer = null;
    const designSnapshot = getState().design;
    void saveDesign(designSnapshot).then(() => {
      if (saveSequence === currentSequence) {
        setState({ saveStatus: "saved" });
      }
    });
  }, AUTOSAVE_DELAY_MS);
}

export const useDesignStore = create<DesignStore>((set, get) => ({
  templateId: DEFAULT_TEMPLATE_ID,
  design: createEmptyDesign(DEFAULT_TEMPLATE_ID),
  activeSide: "front",
  saveStatus: "idle",

  setText: (layerId, value) => {
    hasLocalMutation = true;
    const { templateId, design } = get();
    const template = getTemplate(templateId);
    const layer = template ? findTemplateLayer(template, layerId) : undefined;
    const clampedValue =
      layer?.type === "text" && layer.maxLength !== undefined
        ? value.slice(0, layer.maxLength)
        : value;
    const nextText = { ...design.text };

    if (layer?.type === "text" && clampedValue === layer.content) {
      delete nextText[layerId];
    } else {
      nextText[layerId] = clampedValue;
    }

    set({
      design: {
        ...design,
        text: nextText,
      },
    });
    scheduleAutosave(get, set);
  },

  resetText: (layerId) => {
    hasLocalMutation = true;
    const { design } = get();
    if (!(layerId in design.text)) {
      return;
    }

    const nextText = { ...design.text };
    delete nextText[layerId];

    set({
      design: {
        ...design,
        text: nextText,
      },
    });
    scheduleAutosave(get, set);
  },

  setVisibility: (layerId, visible) => {
    hasLocalMutation = true;
    const { templateId, design } = get();
    const template = getTemplate(templateId);
    const layer = template ? findTemplateLayer(template, layerId) : undefined;
    const nextVisibility = { ...design.visibility };

    if (layer && visible === layer.visible) {
      delete nextVisibility[layerId];
    } else {
      nextVisibility[layerId] = visible;
    }

    set({
      design: {
        ...design,
        visibility: nextVisibility,
      },
    });
    scheduleAutosave(get, set);
  },

  setColor: (roleId, hex) => {
    const normalized = normalizeHex(hex);
    if (normalized === null) {
      return;
    }

    const { templateId, design } = get();
    const template = getTemplate(templateId);
    const role = template?.colors.find((item) => item.id === roleId);
    if (!role) {
      return;
    }

    hasLocalMutation = true;
    const nextColors = { ...design.colors };

    if ("default" in role && normalized === normalizeHex(role.default)) {
      delete nextColors[roleId];
    } else {
      nextColors[roleId] = normalized;
    }

    set({
      design: {
        ...design,
        colors: nextColors,
      },
    });
    scheduleAutosave(get, set);
  },

  resetColor: (roleId) => {
    const { design } = get();
    if (!(roleId in design.colors)) {
      return;
    }

    hasLocalMutation = true;
    const nextColors = { ...design.colors };
    delete nextColors[roleId];

    set({
      design: {
        ...design,
        colors: nextColors,
      },
    });
    scheduleAutosave(get, set);
  },

  resetAllColors: () => {
    const { templateId, design } = get();
    const template = getTemplate(templateId);
    const declaredIds = new Set(template?.colors.map((role) => role.id) ?? []);
    const nextColors: Partial<Record<ColorRoleId, HexColor>> = {};
    let changed = false;

    for (const [roleId, val] of Object.entries(design.colors)) {
      if (declaredIds.has(roleId)) {
        changed = true;
      } else if (val !== undefined) {
        nextColors[roleId] = val;
      }
    }

    if (!changed) {
      return;
    }

    hasLocalMutation = true;
    set({
      design: {
        ...design,
        colors: nextColors,
      },
    });
    scheduleAutosave(get, set);
  },

  applyPalette: (paletteId) => {
    const { templateId, design } = get();
    const template = getTemplate(templateId);
    const palette = template?.palettes?.find((item) => item.id === paletteId);
    if (!template || !palette) {
      return;
    }

    const declaredIds = new Set(template.colors.map((role) => role.id));
    const nextColors: Partial<Record<ColorRoleId, HexColor>> = {};

    // Preserve overrides for undeclared foreign template keys
    for (const [roleId, val] of Object.entries(design.colors)) {
      if (!declaredIds.has(roleId) && val !== undefined) {
        nextColors[roleId] = val;
      }
    }

    // Build base independent overrides from the palette first
    const baseOverrides: Partial<Record<ColorRoleId, HexColor>> = {};
    for (const role of template.colors) {
      if ("default" in role) {
        const rawHex = palette.colors[role.id];
        const normalized = rawHex ? normalizeHex(rawHex) : null;
        if (normalized !== null) {
          baseOverrides[role.id] = normalized;
          if (normalized !== normalizeHex(role.default)) {
            nextColors[role.id] = normalized;
          }
        }
      }
    }

    // Linked roles defined explicitly in the palette become unlinked only if needed;
    // linked roles omitted by the palette remain linked (absent from nextColors).
    const linkedResolvedUnderPalette = resolveColors(template, {
      colors: baseOverrides,
    });
    for (const role of template.colors) {
      if ("link" in role) {
        const rawHex = palette.colors[role.id];
        const normalized = rawHex ? normalizeHex(rawHex) : null;
        if (
          normalized !== null &&
          normalized !== linkedResolvedUnderPalette[role.id]
        ) {
          nextColors[role.id] = normalized;
        }
      }
    }

    hasLocalMutation = true;
    set({
      design: {
        ...design,
        colors: nextColors,
      },
    });
    scheduleAutosave(get, set);
  },

  setTemplate: (templateId) => {
    if (!getTemplate(templateId) || get().templateId === templateId) {
      return;
    }
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    hasLocalMutation = false;
    set({
      templateId,
      design: createEmptyDesign(templateId),
      activeSide: "front",
      saveStatus: "idle",
    });
  },

  setActiveSide: (side) => {
    if (get().activeSide !== side) {
      set({ activeSide: side });
    }
  },

  hydrate: async () => {
    const mutationFlagBeforeLoad = hasLocalMutation;
    const templateId = get().templateId;
    const loaded = await loadDesign(templateId);

    if (
      !loaded ||
      hasLocalMutation !== mutationFlagBeforeLoad ||
      hasLocalMutation ||
      get().templateId !== templateId
    ) {
      return;
    }

    set({
      design: normalizeLoadedDesign(templateId, loaded),
      saveStatus: "idle",
    });
  },

  resetDesign: async () => {
    hasLocalMutation = true;
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    saveSequence += 1;

    const templateId = get().templateId;
    set({
      design: createEmptyDesign(templateId),
      activeSide: "front",
      saveStatus: "idle",
    });

    await clearDesign(templateId);
  },
}));
