import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getActivePalette, getRoleState, resolveColors } from "@/lib/colors";
import { loadDesign, saveDesign } from "@/lib/design-storage";

function installMockWindowStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  const localStorageMock = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
  vi.stubGlobal("window", { localStorage: localStorageMock });
  return store;
}

describe("design store color engine & storage compatibility", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "development");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("loads old saved designs from localStorage and applies custom colors", async () => {
    const oldFormatPayload = JSON.stringify({
      templateId: "moverr-01",
      text: { fullName: "Ada Lovelace" },
      colors: {
        background: "#710222", // default -> stripped from overrides on normalize
        accent: "#12ab34", // custom lowercase -> normalized uppercase
      },
      visibility: {},
      assets: {},
    });
    installMockWindowStorage({
      "cardis:design:moverr-01": oldFormatPayload,
    });

    const loaded = await loadDesign("moverr-01");
    expect(loaded).not.toBeNull();

    const { useDesignStore } = await import("@/store/design-store");
    await useDesignStore.getState().hydrate();

    const { design } = useDesignStore.getState();
    expect(design.text.fullName).toBe("Ada Lovelace");
    expect(design.colors.background).toBeUndefined();
    expect(design.colors.accent).toBe("#12AB34");
  });

  it("ignores undeclared color keys while preserving them across load and save", async () => {
    const storeMap = installMockWindowStorage({
      "cardis:design:moverr-01": JSON.stringify({
        templateId: "moverr-01",
        text: {},
        colors: {
          accent: "#112233",
          surface: "#ABCDEF",
          customForeignRole: "#FEDCBA",
        },
        visibility: {},
        assets: {},
      }),
    });

    const { moverr01Template } = await import("@/templates/moverr-01");
    const { useDesignStore } = await import("@/store/design-store");
    await useDesignStore.getState().hydrate();

    const state = useDesignStore.getState();
    expect(state.design.colors.surface).toBe("#ABCDEF");
    expect(state.design.colors.customForeignRole).toBe("#FEDCBA");

    // resolveColors ignores undeclared keys cleanly
    const resolved = resolveColors(moverr01Template, state.design);
    expect(resolved.surface).toBeUndefined();
    expect(resolved.accent).toBe("#112233");

    // Mutate a declared color -> foreign keys stay preserved in stored JSON
    state.setColor("background", "#445566");
    await saveDesign(useDesignStore.getState().design);
    const saved = JSON.parse(storeMap.get("cardis:design:moverr-01")!);
    expect(saved.colors.surface).toBe("#ABCDEF");
    expect(saved.colors.customForeignRole).toBe("#FEDCBA");
    expect(saved.colors.background).toBe("#445566");
  });

  it("handles setColor, resetColor, resetAllColors, and linked role unlinking/relinking", async () => {
    installMockWindowStorage();
    const { fixtureColorsTemplate } = await import(
      "@/templates/fixtures/fixture-colors"
    );
    const { useDesignStore } = await import("@/store/design-store");

    useDesignStore.getState().setTemplate("fixture-colors");

    // Setting independent role to its own default stores no override
    useDesignStore.getState().setColor("foreground", " #f8fafc ");
    expect(useDesignStore.getState().design.colors.foreground).toBeUndefined();
    expect(
      getRoleState(
        fixtureColorsTemplate,
        useDesignStore.getState().design,
        "foreground"
      )
    ).toBe("default");

    // Unlink linked role via setColor
    useDesignStore.getState().setColor("foregroundMuted", "#f472b6");
    expect(useDesignStore.getState().design.colors.foregroundMuted).toBe(
      "#F472B6"
    );
    expect(
      getRoleState(
        fixtureColorsTemplate,
        useDesignStore.getState().design,
        "foregroundMuted"
      )
    ).toBe("custom");

    // resetColor relinks it
    useDesignStore.getState().resetColor("foregroundMuted");
    expect(
      useDesignStore.getState().design.colors.foregroundMuted
    ).toBeUndefined();
    expect(
      getRoleState(
        fixtureColorsTemplate,
        useDesignStore.getState().design,
        "foregroundMuted"
      )
    ).toBe("linked");

    // Invalid hex is ignored
    useDesignStore.getState().setColor("accent", "not-a-hex");
    expect(useDesignStore.getState().design.colors.accent).toBeUndefined();

    // applyPalette clears previous overrides, applies non-default values, and keeps linked role linked
    useDesignStore.getState().setColor("foregroundMuted", "#F472B6");
    useDesignStore.getState().applyPalette("paper");
    const afterPaper = useDesignStore.getState().design;
    expect(afterPaper.colors.foregroundMuted).toBeUndefined();
    expect(
      getRoleState(fixtureColorsTemplate, afterPaper, "foregroundMuted")
    ).toBe("linked");
    expect(getActivePalette(fixtureColorsTemplate, afterPaper)).toBe("paper");

    // resetAllColors clears template overrides cleanly
    useDesignStore.getState().resetAllColors();
    expect(useDesignStore.getState().design.colors).toEqual({});
    expect(
      getActivePalette(fixtureColorsTemplate, useDesignStore.getState().design)
    ).toBe("midnight");
  });
});
