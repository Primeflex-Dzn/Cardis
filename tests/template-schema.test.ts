import { describe, expect, it } from "vitest";
import { CardDesignSchema, TemplateSchema } from "@/lib/template-schema";
import { fixtureColorsTemplate } from "@/templates/fixtures/fixture-colors";
import { moverr01Template } from "@/templates/moverr-01";

describe("TemplateSchema validation", () => {
  it("accepts moverr-01 and fixture-colors templates", () => {
    expect(TemplateSchema.safeParse(moverr01Template).success).toBe(true);
    expect(TemplateSchema.safeParse(fixtureColorsTemplate).success).toBe(true);
  });

  it("rejects direct self-cycles, mutual cycles, and cycles via 'over'", () => {
    const selfCycle = {
      ...moverr01Template,
      colors: [
        ...moverr01Template.colors,
        { id: "loop", label: "Loop", link: { to: "loop" } },
      ],
    };
    expect(TemplateSchema.safeParse(selfCycle).success).toBe(false);

    const mutualCycle = {
      ...moverr01Template,
      colors: [
        ...moverr01Template.colors,
        { id: "a", label: "A", link: { to: "b" } },
        { id: "b", label: "B", link: { to: "a" } },
      ],
    };
    expect(TemplateSchema.safeParse(mutualCycle).success).toBe(false);

    const overCycle = {
      ...moverr01Template,
      colors: [
        ...moverr01Template.colors,
        {
          id: "a",
          label: "A",
          link: { to: "foreground", opacity: 0.5, over: "b" },
        },
        { id: "b", label: "B", link: { to: "a" } },
      ],
    };
    expect(TemplateSchema.safeParse(overCycle).success).toBe(false);
  });

  it("allows depth 3 links and rejects depth > 3", () => {
    const depth3 = {
      ...moverr01Template,
      colors: [
        ...moverr01Template.colors,
        { id: "r1", label: "R1", link: { to: "foreground" } },
        { id: "r2", label: "R2", link: { to: "r1" } },
        { id: "r3", label: "R3", link: { to: "r2" } },
      ],
    };
    expect(TemplateSchema.safeParse(depth3).success).toBe(true);

    const depth4 = {
      ...depth3,
      colors: [
        ...depth3.colors,
        { id: "r4", label: "R4", link: { to: "r3" } },
      ],
    };
    expect(TemplateSchema.safeParse(depth4).success).toBe(false);
  });

  it("rejects missing role references across layers, backgrounds, contrastAgainst, and links", () => {
    const missingTextRole = {
      ...moverr01Template,
      sides: {
        ...moverr01Template.sides,
        front: {
          ...moverr01Template.sides.front,
          layers: [
            ...moverr01Template.sides.front.layers,
            {
              id: "badText",
              label: "Bad",
              type: "text" as const,
              content: "Hi",
              fontFamily: "Inter",
              fontWeight: 400,
              fontSize: 14,
              lineHeight: 1.2,
              letterSpacing: 0,
              align: "left" as const,
              color: "nonExistent",
              overflow: "wrap" as const,
              visible: true,
              toggleable: false,
              position: { x: 10, y: 10, anchor: "top-left" as const },
            },
          ],
        },
      },
    };
    expect(TemplateSchema.safeParse(missingTextRole).success).toBe(false);

    const missingContrastAgainst = {
      ...fixtureColorsTemplate,
      sides: {
        ...fixtureColorsTemplate.sides,
        back: {
          ...fixtureColorsTemplate.sides.back,
          layers: [
            {
              id: "badContrast",
              label: "Bad",
              type: "text" as const,
              content: "Hi",
              fontFamily: "Inter",
              fontWeight: 400,
              fontSize: 14,
              lineHeight: 1.2,
              letterSpacing: 0,
              align: "left" as const,
              color: "foreground",
              contrastAgainst: "missingSurface",
              overflow: "wrap" as const,
              visible: true,
              toggleable: false,
              position: { x: 10, y: 10, anchor: "top-left" as const },
            },
          ],
        },
      },
    };
    expect(TemplateSchema.safeParse(missingContrastAgainst).success).toBe(false);

    const missingSideBg = {
      ...moverr01Template,
      sides: {
        ...moverr01Template.sides,
        front: {
          ...moverr01Template.sides.front,
          background: "missingBg",
        },
      },
    };
    expect(TemplateSchema.safeParse(missingSideBg).success).toBe(false);

    const missingSlotRole = {
      ...moverr01Template,
      sides: {
        ...moverr01Template.sides,
        front: {
          ...moverr01Template.sides.front,
          layers: [
            {
              ...moverr01Template.sides.front.layers[1],
              tints: { main: "missingSlot" },
            },
          ],
        },
      },
    };
    expect(TemplateSchema.safeParse(missingSlotRole).success).toBe(false);
  });

  it("rejects duplicate role IDs and invalid palette role definitions", () => {
    const dupRole = {
      ...moverr01Template,
      colors: [
        ...moverr01Template.colors,
        { id: "accent", label: "Dup", default: "#123456" },
      ],
    };
    expect(TemplateSchema.safeParse(dupRole).success).toBe(false);

    const missingIndependentPaletteRole = {
      ...fixtureColorsTemplate,
      palettes: [
        {
          id: "incomplete",
          name: "Incomplete",
          colors: {
            background: "#000000",
            // surface omitted -> invalid because surface is independent
            foreground: "#FFFFFF",
            accent: "#FF0000",
            highlight: "#00FF00",
          },
        },
      ],
    };
    expect(
      TemplateSchema.safeParse(missingIndependentPaletteRole).success
    ).toBe(false);
  });

  it("accepts backward-compatible old CardDesign JSON formats", () => {
    const oldSavedDesign = {
      templateId: "moverr-01",
      text: { fullName: "Ada Lovelace" },
      colors: {
        background: "#112233",
        accent: "#abcdef",
        foreground: "#fff",
      },
      visibility: { email: false },
      assets: {},
    };

    const result = CardDesignSchema.safeParse(oldSavedDesign);
    expect(result.success).toBe(true);
  });

  it("validates up to 5 valid hex suggestions on color roles", () => {
    const validSuggestions = {
      ...moverr01Template,
      colors: [
        {
          ...moverr01Template.colors[0],
          suggestions: ["#112233", "#445566", "#778899", "#AABBCC", "#fff"],
        },
        ...moverr01Template.colors.slice(1),
      ],
    };
    expect(TemplateSchema.safeParse(validSuggestions).success).toBe(true);

    const tooManySuggestions = {
      ...moverr01Template,
      colors: [
        {
          ...moverr01Template.colors[0],
          suggestions: [
            "#112233",
            "#445566",
            "#778899",
            "#AABBCC",
            "#DDEEFF",
            "#000000",
          ],
        },
        ...moverr01Template.colors.slice(1),
      ],
    };
    expect(TemplateSchema.safeParse(tooManySuggestions).success).toBe(false);

    const invalidSuggestionHex = {
      ...moverr01Template,
      colors: [
        {
          ...moverr01Template.colors[0],
          suggestions: ["112233"],
        },
        ...moverr01Template.colors.slice(1),
      ],
    };
    expect(TemplateSchema.safeParse(invalidSuggestionHex).success).toBe(false);
  });
});
