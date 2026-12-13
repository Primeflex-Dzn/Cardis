import { describe, expect, it } from "vitest";
import {
  CONTRAST_MIN_RATIO,
  DEFAULT_COLOR_SUGGESTIONS,
  formatTextLegibilityToasts,
  getActivePalette,
  getContrastIssues,
  getContrastRatio,
  getRoleDormantUsage,
  getRoleState,
  getRoleUsage,
  getTextLegibilityIssuesForPick,
  isRoleUsed,
  isSameColor,
  MAX_LEGIBILITY_TOASTS_PER_PICK,
  normalizeHex,
  resolveColors,
  resolvePaletteColors,
} from "@/lib/colors";
import { resolveCard } from "@/lib/resolve-card";
import type { CardDesign, Template } from "@/lib/template-schema";
import { fixtureColorsTemplate } from "@/templates/fixtures/fixture-colors";
import { moverr01Template } from "@/templates/moverr-01";

function emptyDesign(templateId: string): CardDesign {
  return {
    templateId,
    text: {},
    colors: {},
    visibility: {},
    assets: {},
  };
}

describe("normalizeHex", () => {
  it("normalizes 3-digit and 6-digit hex strings to uppercase #RRGGBB", () => {
    expect(normalizeHex("#fff")).toBe("#FFFFFF");
    expect(normalizeHex(" #a1b ")).toBe("#AA11BB");
    expect(normalizeHex("#ee3405")).toBe("#EE3405");
    expect(normalizeHex("#710222")).toBe("#710222");
  });

  it("returns null for invalid hex values", () => {
    expect(normalizeHex("")).toBeNull();
    expect(normalizeHex("FF0000")).toBeNull();
    expect(normalizeHex("#12")).toBeNull();
    expect(normalizeHex("#12345")).toBeNull();
    expect(normalizeHex("#11223344")).toBeNull();
    expect(normalizeHex("#GGGGGG")).toBeNull();
  });
});

describe("resolveColors & linked blending", () => {
  it("resolves opacity: 1 links identically to the target role", () => {
    const tpl: Template = {
      ...moverr01Template,
      colors: [
        { id: "background", label: "Bg", default: "#102030" },
        { id: "foreground", label: "Fg", default: "#FFFFFF" },
        { id: "accent", label: "Accent", default: "#EE3405" },
        { id: "copy", label: "Copy", link: { to: "accent", opacity: 1 } },
      ],
    };

    const resolved = resolveColors(tpl, emptyDesign(tpl.id));
    expect(resolved.copy).toBe("#EE3405");

    const updated = resolveColors(tpl, { colors: { accent: "#12ab34" } });
    expect(updated.copy).toBe("#12AB34");
  });

  it("blends opacity < 1 linked roles toward 'over' (default background)", () => {
    // 70% white (#FFFFFF = 255) over black (#000000 = 0) => round(255 * 0.7) = 179 = 0xB3
    const tpl: Template = {
      ...moverr01Template,
      colors: [
        { id: "background", label: "Bg", default: "#000000" },
        { id: "foreground", label: "Fg", default: "#FFFFFF" },
        { id: "accent", label: "Accent", default: "#EE3405" },
        {
          id: "muted",
          label: "Muted",
          link: { to: "foreground", opacity: 0.7 },
        },
      ],
    };

    const resolved = resolveColors(tpl, emptyDesign(tpl.id));
    expect(resolved.muted).toBe("#B3B3B3");
  });

  it("re-blends linked roles when target or custom over role changes", () => {
    const base = resolveColors(
      fixtureColorsTemplate,
      emptyDesign(fixtureColorsTemplate.id)
    );
    const fgUpdated = resolveColors(fixtureColorsTemplate, {
      colors: { foreground: "#FDE047" },
    });
    const bgUpdated = resolveColors(fixtureColorsTemplate, {
      colors: { background: "#312E81" },
    });

    expect(fgUpdated.foregroundMuted).not.toBe(base.foregroundMuted);
    expect(bgUpdated.foregroundMuted).not.toBe(base.foregroundMuted);
  });

  it("supports getRoleState across default, linked, and custom overrides", () => {
    expect(
      getRoleState(
        fixtureColorsTemplate,
        emptyDesign(fixtureColorsTemplate.id),
        "foreground"
      )
    ).toBe("default");
    expect(
      getRoleState(
        fixtureColorsTemplate,
        emptyDesign(fixtureColorsTemplate.id),
        "foregroundMuted"
      )
    ).toBe("linked");
    expect(
      getRoleState(
        fixtureColorsTemplate,
        { colors: { foregroundMuted: "#F472B6" } },
        "foregroundMuted"
      )
    ).toBe("custom");
    expect(
      getRoleState(
        fixtureColorsTemplate,
        { colors: { background: "#112233" } },
        "background"
      )
    ).toBe("custom");
  });

  it("ignores undeclared keys in design.colors during resolution", () => {
    const resolved = resolveColors(moverr01Template, {
      colors: {
        background: "#123456",
        surface: "#AABBCC",
        unknownRole: "#DEADBF",
      },
    });
    expect(resolved).toEqual({
      background: "#123456",
      accent: "#EE3405",
      foreground: "#FFFFFF",
    });
    expect(resolved.surface).toBeUndefined();
    expect(resolved.unknownRole).toBeUndefined();
  });

  it("attaches resolved colors cleanly in resolveCard", () => {
    const resolved = resolveCard(moverr01Template, emptyDesign("moverr-01"));
    expect(resolved.resolvedColors).toEqual({
      background: "#710222",
      accent: "#EE3405",
      foreground: "#FFFFFF",
    });
  });
});

describe("getRoleUsage & isRoleUsed", () => {
  it("counts visible layers on both sides and excludes QR layers", () => {
    const usage = getRoleUsage(
      moverr01Template,
      emptyDesign("moverr-01"),
      "foreground"
    );
    expect(usage).toEqual(
      expect.arrayContaining([
        { layerId: "logo", side: "front" },
        { layerId: "logoMark", side: "back" },
        { layerId: "fullName", side: "back" },
        { layerId: "title", side: "back" },
        { layerId: "website", side: "back" },
        { layerId: "phone", side: "back" },
        { layerId: "email", side: "back" },
        { layerId: "address", side: "back" },
      ])
    );
    expect(usage.find((entry) => entry.layerId === "qr")).toBeUndefined();
  });

  it("excludes hidden layers, empty/whitespace text, and children inside hidden stacks", () => {
    const design: CardDesign = {
      templateId: "moverr-01",
      text: { website: "   ", phone: "" },
      colors: {},
      visibility: { pattern: false, email: false },
      assets: {},
    };

    expect(getRoleUsage(moverr01Template, design, "accent")).toEqual([]);
    expect(isRoleUsed(moverr01Template, design, "accent")).toBe(false);

    const fgUsage = getRoleUsage(moverr01Template, design, "foreground");
    const ids = fgUsage.map((item) => item.layerId);
    expect(ids).not.toContain("website");
    expect(ids).not.toContain("phone");
    expect(ids).not.toContain("email");
    expect(ids).toContain("address");

    // Hiding the entire bottomRow stack hides address inside contactBlock too
    const hiddenStackDesign: CardDesign = {
      ...emptyDesign("moverr-01"),
      visibility: { contactBlock: false },
    };
    const fgAfterStackHide = getRoleUsage(
      moverr01Template,
      hiddenStackDesign,
      "foreground"
    ).map((item) => item.layerId);
    expect(fgAfterStackHide).not.toContain("address");
  });

  it("tracks multi-slot artwork tints, shape fill/stroke, and linked role chains", () => {
    const baseDesign = emptyDesign(fixtureColorsTemplate.id);

    // foreground is used directly by duoMark (main) & cardName & backNote,
    // AND transitively via foregroundMuted by duoMark (detail), cardTitle, and dividerLine.
    const fgUsage = getRoleUsage(
      fixtureColorsTemplate,
      baseDesign,
      "foreground"
    );
    expect(fgUsage.map((u) => `${u.side}:${u.layerId}`)).toEqual(
      expect.arrayContaining([
        "front:duoMark",
        "front:cardName",
        "front:cardTitle",
        "back:dividerLine",
        "back:backNote",
      ])
    );

    // Unlinking foregroundMuted removes cardTitle and dividerLine from foreground's transitive usage
    const unlinkedDesign: CardDesign = {
      ...baseDesign,
      colors: { foregroundMuted: "#F472B6" },
    };
    const fgAfterUnlink = getRoleUsage(
      fixtureColorsTemplate,
      unlinkedDesign,
      "foreground"
    ).map((u) => u.layerId);
    expect(fgAfterUnlink).not.toContain("cardTitle");
    expect(fgAfterUnlink).not.toContain("dividerLine");

    // highlight & accent are used only by accentEllipse
    expect(
      getRoleUsage(fixtureColorsTemplate, baseDesign, "highlight")
    ).toEqual([{ layerId: "accentEllipse", side: "front" }]);
    expect(isRoleUsed(fixtureColorsTemplate, baseDesign, "highlight")).toBe(
      true
    );

    // Toggling off accentEllipse leaves highlight & accent completely unused
    const ellipseOffDesign: CardDesign = {
      ...baseDesign,
      visibility: { accentEllipse: false },
    };
    expect(
      getRoleUsage(fixtureColorsTemplate, ellipseOffDesign, "highlight")
    ).toEqual([]);
    expect(
      isRoleUsed(fixtureColorsTemplate, ellipseOffDesign, "highlight")
    ).toBe(false);
    expect(
      isRoleUsed(fixtureColorsTemplate, ellipseOffDesign, "accent")
    ).toBe(false);
  });
});

describe("contrast math & helpers", () => {
  it("computes exact WCAG contrast ratios for black/white and equal colors", () => {
    expect(getContrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(getContrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(getContrastRatio("#710222", "#710222")).toBeCloseTo(1, 5);
  });

  it("exempts Moverr's decorative pattern from contrast issues", () => {
    const issues = getContrastIssues(
      moverr01Template,
      emptyDesign("moverr-01")
    );
    expect(issues).toEqual([]);
  });

  it("reports non-decorative layers below 3:1 against contrastAgainst", () => {
    expect(CONTRAST_MIN_RATIO).toBe(3);

    const lowContrastDesign: CardDesign = {
      ...emptyDesign(fixtureColorsTemplate.id),
      colors: { foreground: "#334155" },
    };
    const issues = getContrastIssues(fixtureColorsTemplate, lowContrastDesign);

    expect(issues.length).toBeGreaterThan(0);
    // accentEllipse & dividerLine are decorative so they are exempt
    expect(issues.find((i) => i.layerId === "accentEllipse")).toBeUndefined();
    expect(issues.find((i) => i.layerId === "dividerLine")).toBeUndefined();
    // cardName & cardTitle check against 'surface'
    const nameIssue = issues.find((i) => i.layerId === "cardName");
    expect(nameIssue).toBeDefined();
    expect(nameIssue?.against).toBe("surface");
    expect(nameIssue!.ratio).toBeLessThan(CONTRAST_MIN_RATIO);
    // backNote checks against 'background'
    const backIssue = issues.find((i) => i.layerId === "backNote");
    expect(backIssue).toBeDefined();
    expect(backIssue?.against).toBe("background");
  });
});

describe("palettes resolution & detection", () => {
  it("resolves palette colors while keeping omitted linked roles linked", () => {
    const resolved = resolvePaletteColors(fixtureColorsTemplate, "paper");
    expect(resolved).not.toBeNull();
    expect(resolved?.background).toBe("#FAF7F2");
    expect(resolved?.foreground).toBe("#1C1917");
    expect(resolved?.foregroundMuted).not.toBe("#F8FAFC");
  });

  it("detects active palette only when resolved colors match", () => {
    expect(
      getActivePalette(
        fixtureColorsTemplate,
        emptyDesign(fixtureColorsTemplate.id)
      )
    ).toBe("midnight");

    const paperPalette = fixtureColorsTemplate.palettes!.find(
      (p) => p.id === "paper"
    )!;
    expect(
      getActivePalette(fixtureColorsTemplate, {
        colors: paperPalette.colors,
      })
    ).toBe("paper");

    expect(
      getActivePalette(fixtureColorsTemplate, {
        colors: { ...paperPalette.colors, accent: "#00FF00" },
      })
    ).toBeNull();
  });
});

describe("isSameColor & DEFAULT_COLOR_SUGGESTIONS", () => {
  it("compares hex colors case-insensitively and across #RGB/#RRGGBB forms", () => {
    expect(isSameColor("#fff", "#FFFFFF")).toBe(true);
    expect(isSameColor(" #a1b ", "#AA11BB")).toBe(true);
    expect(isSameColor("#ee3405", "#EE3405")).toBe(true);
    expect(isSameColor("#710222", "#EE3405")).toBe(false);
    expect(isSameColor("FFFFFF", "#FFFFFF")).toBe(false);
    expect(isSameColor("#GGGGGG", "#000000")).toBe(false);
  });

  it("defines the 5 default preset swatch hexes from Paper in one place", () => {
    expect(DEFAULT_COLOR_SUGGESTIONS).toEqual([
      "#00D743",
      "#229EFF",
      "#FF6825",
      "#A920DF",
      "#FFE066",
    ]);
  });
});

describe("getRoleDormantUsage", () => {
  it("reports 'toggled off' for hidden layers and 'empty text' for blank text layers with layer labels", () => {
    const design: CardDesign = {
      templateId: "moverr-01",
      text: { title: "   " },
      colors: {},
      visibility: { pattern: false, email: false },
      assets: {},
    };

    expect(getRoleDormantUsage(moverr01Template, design, "accent")).toEqual([
      {
        layerId: "pattern",
        label: "Background Pattern",
        side: "front",
        reason: "toggled off",
      },
    ]);

    expect(getRoleDormantUsage(moverr01Template, design, "foreground")).toEqual([
      {
        layerId: "title",
        label: "Job Title",
        side: "back",
        reason: "empty text",
      },
      {
        layerId: "email",
        label: "Email address",
        side: "back",
        reason: "toggled off",
      },
    ]);
  });

  it("excludes visible layers and QR layers from dormant usage", () => {
    const design: CardDesign = {
      templateId: "moverr-01",
      text: {},
      colors: {},
      visibility: { qr: false },
      assets: {},
    };

    expect(getRoleDormantUsage(moverr01Template, design, "foreground")).toEqual(
      []
    );
  });

  it("tracks hidden stack children and transitive active links in dormant usage", () => {
    const hiddenStackDesign: CardDesign = {
      templateId: "moverr-01",
      text: { address: "" },
      colors: {},
      visibility: { contactBlock: false },
      assets: {},
    };

    // An ancestor-hidden stack marks children as toggled off cleanly
    expect(
      getRoleDormantUsage(moverr01Template, hiddenStackDesign, "foreground")
    ).toEqual([
      {
        layerId: "website",
        label: "Website",
        side: "back",
        reason: "toggled off",
      },
      {
        layerId: "phone",
        label: "Phone Number",
        side: "back",
        reason: "toggled off",
      },
      {
        layerId: "email",
        label: "Email address",
        side: "back",
        reason: "toggled off",
      },
      {
        layerId: "address",
        label: "Address",
        side: "back",
        reason: "toggled off",
      },
    ]);

    // Clearing Job Title (which uses linked foregroundMuted) shows dormant usage for both foregroundMuted and foreground
    const emptyLinkedTextDesign: CardDesign = {
      templateId: "fixture-colors",
      text: { cardTitle: "" },
      colors: {},
      visibility: {},
      assets: {},
    };

    expect(
      getRoleDormantUsage(
        fixtureColorsTemplate,
        emptyLinkedTextDesign,
        "foregroundMuted"
      )
    ).toEqual([
      {
        layerId: "cardTitle",
        label: "Job Title",
        side: "front",
        reason: "empty text",
      },
    ]);

    expect(
      getRoleDormantUsage(
        fixtureColorsTemplate,
        emptyLinkedTextDesign,
        "foreground"
      )
    ).toEqual([
      {
        layerId: "cardTitle",
        label: "Job Title",
        side: "front",
        reason: "empty text",
      },
    ]);
  });
});


describe("getTextLegibilityIssuesForPick & formatTextLegibilityToasts", () => {
  const moverrBackTextLayers = [
    "back:fullName",
    "back:title",
    "back:website",
    "back:phone",
    "back:email",
    "back:address",
  ];

  it("reports a text issue when the picked role is the text's color role", () => {
    const design: CardDesign = {
      ...emptyDesign("moverr-01"),
      colors: { foreground: "#710222" },
    };
    const issues = getTextLegibilityIssuesForPick(
      moverr01Template,
      design,
      "foreground"
    );
    expect(issues).toHaveLength(1);
    expect(issues[0]?.textRole).toBe("foreground");
    expect(issues[0]?.against).toBe("background");
    expect(issues[0]?.layers).toEqual(moverrBackTextLayers);
    expect(formatTextLegibilityToasts(moverr01Template, issues)).toEqual([
      "Primary Text may be hard to read on Background Color.",
    ]);
  });

  it("reports a text issue when the picked role is the role the text sits against", () => {
    const design: CardDesign = {
      ...emptyDesign("moverr-01"),
      colors: { background: "#FFFFFF" },
    };
    const issues = getTextLegibilityIssuesForPick(
      moverr01Template,
      design,
      "background"
    );
    expect(issues.map((i) => `${i.textRole}:${i.against}`)).toEqual([
      "foreground:background",
    ]);
  });

  it("returns nothing for a pick unrelated to an existing issue", () => {
    const design: CardDesign = {
      ...emptyDesign("moverr-01"),
      colors: { foreground: "#710222", accent: "#00D743" },
    };
    // The issue exists, but picking the accent does not involve its roles.
    expect(getContrastIssues(moverr01Template, design).length).toBeGreaterThan(0);
    expect(
      getTextLegibilityIssuesForPick(moverr01Template, design, "accent")
    ).toEqual([]);
  });

  it("returns nothing when the pick fixes the issue", () => {
    const fixedDesign: CardDesign = {
      ...emptyDesign("moverr-01"),
      colors: { foreground: "#FFE066" },
    };
    expect(
      getTextLegibilityIssuesForPick(moverr01Template, fixedDesign, "foreground")
    ).toEqual([]);
  });

  it("ignores decorative layers", () => {
    // Moverr's pattern (accent) is decorative: accent equal to background is fine.
    const design: CardDesign = {
      ...emptyDesign("moverr-01"),
      colors: { accent: "#710222" },
    };
    expect(
      getTextLegibilityIssuesForPick(moverr01Template, design, "accent")
    ).toEqual([]);
    expect(
      getTextLegibilityIssuesForPick(moverr01Template, design, "background")
    ).toEqual([]);
  });

  it("ignores artwork and shape issues (text only)", () => {
    // All back text is empty, so only the logo artworks use foreground.
    const design: CardDesign = {
      ...emptyDesign("moverr-01"),
      text: {
        fullName: "",
        title: "",
        website: "",
        phone: "",
        email: "",
        address: "",
      },
      colors: { foreground: "#710222" },
    };
    const allIssues = getContrastIssues(moverr01Template, design);
    expect(allIssues.map((i) => i.layerId).sort()).toEqual(["logo", "logoMark"]);
    expect(
      getTextLegibilityIssuesForPick(moverr01Template, design, "foreground")
    ).toEqual([]);
  });

  it("returns up to two pair messages directly and summarizes overflow as '{N} more color pairs may be hard to read.'", () => {
    const twoPairDesign: CardDesign = {
      ...emptyDesign(fixtureColorsTemplate.id),
      colors: { foreground: "#1E293B" },
    };
    const twoIssues = getTextLegibilityIssuesForPick(
      fixtureColorsTemplate,
      twoPairDesign,
      "background"
    );
    expect(twoIssues.map((i) => `${i.textRole}:${i.against}`)).toEqual([
      "foregroundMuted:surface",
      "foreground:background",
    ]);
    expect(formatTextLegibilityToasts(fixtureColorsTemplate, twoIssues)).toEqual([
      "Secondary Text may be hard to read on Surface Color.",
      "Primary Text may be hard to read on Background Color.",
    ]);

    const threePairDesign: CardDesign = {
      ...emptyDesign(fixtureColorsTemplate.id),
      colors: { foreground: "#1E293B", accentSecondary: "#0F172A" },
    };
    const threeIssues = getTextLegibilityIssuesForPick(
      fixtureColorsTemplate,
      threePairDesign,
      "background"
    );
    expect(threeIssues.map((i) => `${i.textRole}:${i.against}`)).toEqual([
      "foregroundMuted:surface",
      "accentSecondary:background",
      "foreground:background",
    ]);
    expect(MAX_LEGIBILITY_TOASTS_PER_PICK).toBe(2);
    expect(
      formatTextLegibilityToasts(fixtureColorsTemplate, threeIssues)
    ).toEqual([
      "Secondary Text may be hard to read on Surface Color.",
      "2 more color pairs may be hard to read.",
    ]);

    const fourPairDesign: CardDesign = {
      ...emptyDesign(fixtureColorsTemplate.id),
      colors: { foreground: "#334155", accentSecondary: "#1E293B" },
    };
    const fourIssues = getTextLegibilityIssuesForPick(
      fixtureColorsTemplate,
      fourPairDesign,
      ["foreground", "accentSecondary", "surface", "background"]
    );
    expect(fourIssues.map((i) => `${i.textRole}:${i.against}`)).toEqual([
      "foreground:surface",
      "foregroundMuted:surface",
      "accentSecondary:background",
      "foreground:background",
    ]);
    expect(
      formatTextLegibilityToasts(fixtureColorsTemplate, fourIssues)
    ).toEqual([
      "Primary Text may be hard to read on Surface Color.",
      "3 more color pairs may be hard to read.",
    ]);
  });

  it("follows linked roles while linked and stops after unlinking", () => {
    const linkedDesign: CardDesign = {
      ...emptyDesign(fixtureColorsTemplate.id),
      colors: { foreground: "#1E293B" },
    };
    const linkedPairs = getTextLegibilityIssuesForPick(
      fixtureColorsTemplate,
      linkedDesign,
      "foreground"
    ).map((i) => `${i.textRole}:${i.against}`);
    expect(linkedPairs).toEqual([
      "foreground:surface",
      "foregroundMuted:surface",
      "foreground:background",
    ]);

    const unlinkedDesign: CardDesign = {
      ...emptyDesign(fixtureColorsTemplate.id),
      colors: { foreground: "#1E293B", foregroundMuted: "#1E293B" },
    };
    const afterUnlink = getTextLegibilityIssuesForPick(
      fixtureColorsTemplate,
      unlinkedDesign,
      "foreground"
    ).map((i) => `${i.textRole}:${i.against}`);
    expect(afterUnlink).not.toContain("foregroundMuted:surface");
    expect(
      getTextLegibilityIssuesForPick(
        fixtureColorsTemplate,
        unlinkedDesign,
        "foregroundMuted"
      ).map((i) => `${i.textRole}:${i.against}`)
    ).toEqual(["foregroundMuted:surface"]);
  });

  it("accepts several picked roles at once (palette apply)", () => {
    const paperPalette = fixtureColorsTemplate.palettes!.find(
      (p) => p.id === "paper"
    )!;
    const design: CardDesign = {
      ...emptyDesign(fixtureColorsTemplate.id),
      colors: { ...paperPalette.colors, foreground: "#EFE9DF" },
    };
    const pairs = getTextLegibilityIssuesForPick(
      fixtureColorsTemplate,
      design,
      Object.keys(paperPalette.colors)
    ).map((i) => `${i.textRole}:${i.against}`);
    expect(pairs).toContain("foreground:surface");
  });
});
