import type { CardDesign, Template } from "@/lib/template-schema";

export const fixtureColorsSvgAssets: Record<string, string> = {
  "/templates/fixture-colors/duo.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" style="display:block">
  <rect x="4" y="8" width="38" height="38" rx="10" fill="var(--card-slot-main, currentColor)" />
  <circle cx="46" cy="42" r="14" fill="var(--card-slot-detail, currentColor)" />
</svg>`,
};

export const fixtureColorsTemplate: Template = {
  id: "fixture-colors",
  name: "Color Engine Fixture",
  version: 1,
  size: { width: 595, height: 340 },
  cornerRadius: 8,
  colors: [
    {
      id: "background",
      label: "Background Color",
      group: "Base",
      default: "#0F172A",
    },
    {
      id: "surface",
      label: "Surface Color",
      group: "Surface",
      default: "#1E293B",
    },
    {
      id: "foreground",
      label: "Primary Text",
      group: "Text",
      default: "#F8FAFC",
    },
    {
      id: "foregroundMuted",
      label: "Secondary Text",
      group: "Text",
      link: { to: "foreground", opacity: 0.7, over: "background" },
    },
    {
      id: "accent",
      label: "Primary Color",
      group: "Brand",
      default: "#38BDF8",
    },
    {
      id: "accentSecondary",
      label: "Secondary Color",
      group: "Brand",
      default: "#A78BFA",
    },
    {
      id: "highlight",
      label: "Highlight",
      group: "Brand",
      default: "#F59E0B",
      suggestions: ["#F59E0B", "#EC4899", "#10B981", "#6366F1"],
    },
  ],
  palettes: [
    {
      id: "midnight",
      name: "Midnight Slate",
      colors: {
        background: "#0F172A",
        surface: "#1E293B",
        foreground: "#F8FAFC",
        accent: "#38BDF8",
        accentSecondary: "#A78BFA",
        highlight: "#F59E0B",
      },
    },
    {
      id: "paper",
      name: "Warm Paper",
      colors: {
        background: "#FAF7F2",
        surface: "#EFE9DF",
        foreground: "#1C1917",
        accent: "#DC2626",
        accentSecondary: "#7C3AED",
        highlight: "#D97706",
      },
    },
    {
      id: "muted-dusk",
      name: "Muted Dusk",
      colors: {
        background: "#0F172A",
        surface: "#1E293B",
        foreground: "#334155",
        accent: "#38BDF8",
        accentSecondary: "#1E293B",
        highlight: "#F59E0B",
      },
    },
  ],
  sides: {
    front: {
      background: "background",
      layers: [
        {
          id: "surfacePanel",
          label: "Surface Card Panel",
          type: "shape",
          shape: "rect",
          width: 316,
          height: 276,
          fill: "surface",
          radius: 12,
          visible: true,
          toggleable: false,
          decorative: true,
          position: { x: 24, y: 32, anchor: "top-left" },
        },
        {
          id: "duoMark",
          label: "Two-Slot Mark",
          type: "artwork",
          src: "/templates/fixture-colors/duo.svg",
          width: 56,
          height: 56,
          tints: {
            main: "foreground",
            detail: "foregroundMuted",
          },
          visible: true,
          toggleable: false,
          contrastAgainst: "surface",
          position: { x: 48, y: 56, anchor: "top-left" },
        },
        {
          id: "cardName",
          label: "Full Name",
          type: "text",
          content: "Alex Rivera",
          fontFamily: "Inter Tight",
          fontWeight: 600,
          fontSize: 26,
          lineHeight: 1.2,
          letterSpacing: 0,
          align: "left",
          color: "foreground",
          contrastAgainst: "surface",
          overflow: "wrap",
          maxLines: 2,
          maxLength: 30,
          visible: true,
          toggleable: false,
          position: { x: 48, y: 156, width: 268, anchor: "top-left" },
        },
        {
          id: "cardTitle",
          label: "Job Title",
          type: "text",
          content: "Product Designer",
          fontFamily: "Inter",
          fontWeight: 400,
          fontSize: 16,
          lineHeight: 1.2,
          letterSpacing: 0,
          align: "left",
          color: "foregroundMuted",
          contrastAgainst: "surface",
          overflow: "wrap",
          maxLines: 2,
          maxLength: 30,
          visible: true,
          toggleable: false,
          position: { x: 48, y: 196, width: 268, anchor: "top-left" },
        },
        {
          id: "accentEllipse",
          label: "Accent Ellipse",
          type: "shape",
          shape: "ellipse",
          width: 148,
          height: 148,
          fill: "accent",
          stroke: "highlight",
          strokeWidth: 4,
          visible: true,
          toggleable: true,
          decorative: true,
          position: { x: 44, y: 96, anchor: "top-right" },
        },
      ],
    },
    back: {
      background: "background",
      layers: [
        {
          id: "backTagline",
          label: "Tagline",
          type: "text",
          content: "Built with Cardis",
          fontFamily: "Inter",
          fontWeight: 400,
          fontSize: 14,
          lineHeight: 1.2,
          letterSpacing: 0,
          align: "left",
          color: "accentSecondary",
          overflow: "shrink",
          maxWidth: 400,
          minFontSize: 10,
          maxLength: 40,
          visible: true,
          toggleable: false,
          position: { x: 32, y: 224, anchor: "top-left" },
        },
        {
          id: "dividerLine",
          label: "Divider Line",
          type: "shape",
          shape: "line",
          width: 531,
          height: 2,
          stroke: "foregroundMuted",
          strokeWidth: 2,
          visible: true,
          toggleable: false,
          decorative: true,
          position: { x: 32, y: 254, anchor: "top-left" },
        },
        {
          id: "backNote",
          label: "Back URL",
          type: "text",
          content: "fixture.cardis.dev",
          fontFamily: "Inter",
          fontWeight: 400,
          fontSize: 14,
          lineHeight: 1.2,
          letterSpacing: 0,
          align: "left",
          color: "foreground",
          overflow: "shrink",
          maxWidth: 400,
          minFontSize: 10,
          maxLength: 40,
          visible: true,
          toggleable: false,
          position: { x: 32, y: 278, anchor: "top-left" },
        },
      ],
    },
  },
};

export interface FixtureDemoVariant {
  id: string;
  label: string;
  description: string;
  design: CardDesign;
}

export const fixtureColorDemoVariants: FixtureDemoVariant[] = [
  {
    id: "default",
    label: "1. Default",
    description:
      "Midnight Slate defaults with foregroundMuted linked 70% over background.",
    design: {
      templateId: "fixture-colors",
      text: {},
      colors: {},
      visibility: {},
      assets: {},
    },
  },
  {
    id: "custom-background",
    label: "2. Custom Background",
    description:
      "Background changed to #312E81; linked foregroundMuted re-blends over the new background.",
    design: {
      templateId: "fixture-colors",
      text: {},
      colors: { background: "#312E81" },
      visibility: {},
      assets: {},
    },
  },
  {
    id: "foreground-changed",
    label: "3. Foreground Changed (Linked Follows)",
    description:
      "Foreground set to #FDE047; linked foregroundMuted title and duo.svg detail slot follow automatically.",
    design: {
      templateId: "fixture-colors",
      text: {},
      colors: { foreground: "#FDE047" },
      visibility: {},
      assets: {},
    },
  },
  {
    id: "title-unlinked",
    label: "4. Title Unlinked (Custom Color)",
    description:
      "foregroundMuted set directly to #F472B6 (unlinked / custom state), independent of foreground.",
    design: {
      templateId: "fixture-colors",
      text: {},
      colors: { foregroundMuted: "#F472B6" },
      visibility: {},
      assets: {},
    },
  },
  {
    id: "ellipse-off",
    label: "5. Ellipse Toggled Off (Usage Report)",
    description:
      "Accent ellipse hidden; highlight and accent report unused across visible layers.",
    design: {
      templateId: "fixture-colors",
      text: {},
      colors: {},
      visibility: { accentEllipse: false },
      assets: {},
    },
  },
  {
    id: "low-contrast",
    label: "6. Low-Contrast Variant",
    description:
      "Foreground set to #334155 over surface #1E293B & background #0F172A, triggering < 3:1 contrast warnings.",
    design: {
      templateId: "fixture-colors",
      text: {},
      colors: { foreground: "#334155" },
      visibility: {},
      assets: {},
    },
  },
];

export const fixtureColorsTabShowcaseDesigns = {
  palettesDefault: {
    templateId: "fixture-colors",
    text: {},
    colors: {},
    visibility: {},
    assets: {},
  } satisfies CardDesign,
  linked: {
    templateId: "fixture-colors",
    text: {},
    colors: {},
    visibility: {},
    assets: {},
  } satisfies CardDesign,
  customUnlinked: {
    templateId: "fixture-colors",
    text: {},
    colors: { foregroundMuted: "#F472B6" },
    visibility: {},
    assets: {},
  } satisfies CardDesign,
  notUsed: {
    templateId: "fixture-colors",
    text: {},
    colors: {},
    visibility: { accentEllipse: false },
    assets: {},
  } satisfies CardDesign,
  contrastWarning: {
    templateId: "fixture-colors",
    text: {},
    colors: { foreground: "#334155" },
    visibility: {},
    assets: {},
  } satisfies CardDesign,
  invalidHex: {
    templateId: "fixture-colors",
    text: {},
    colors: { accent: "#229EFF" },
    visibility: {},
    assets: {},
  } satisfies CardDesign,
};
