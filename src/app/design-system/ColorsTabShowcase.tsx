"use client";

import { useState } from "react";
import {
  ColorRoleSection,
  PalettesRow,
  summarizeContrastNotices,
} from "@/components/editor/ColorsTab";
import { Panel } from "@/components/ui/panel";
import {
  getActivePalette,
  getContrastIssues,
  getRoleDormantUsage,
  getRoleState,
  isRoleUsed,
  resolveColors,
} from "@/lib/colors";
import type { CardDesign, ColorRoleId, HexColor } from "@/lib/template-schema";
import {
  fixtureColorsTabShowcaseDesigns,
  fixtureColorsTemplate,
} from "@/templates/fixtures/fixture-colors";

function applyRoleOverride(
  design: CardDesign,
  roleId: ColorRoleId,
  hex: HexColor
): CardDesign {
  const role = fixtureColorsTemplate.colors.find((item) => item.id === roleId);
  const nextColors = { ...design.colors };
  if (role && "default" in role && role.default.toUpperCase() === hex) {
    delete nextColors[roleId];
  } else {
    nextColors[roleId] = hex;
  }
  return { ...design, colors: nextColors };
}

function clearRoleOverride(design: CardDesign, roleId: ColorRoleId): CardDesign {
  const nextColors = { ...design.colors };
  delete nextColors[roleId];
  return { ...design, colors: nextColors };
}

function ShowcaseItem({
  title,
  description,
  testId,
  children,
}: {
  title: string;
  description: string;
  testId: string;
  children: React.ReactNode;
}) {
  return (
    <Panel
      variant="surface"
      data-testid={testId}
      className="flex flex-col gap-3 border border-border"
    >
      <div className="flex flex-col gap-0.5">
        <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
          {title}
        </h3>
        <p className="text-xs leading-4 text-text-muted">{description}</p>
      </div>
      <div className="w-full max-w-[var(--edit-panel-content-width)]">
        {children}
      </div>
    </Panel>
  );
}

export function ColorsTabShowcase() {
  const [palettesDesign, setPalettesDesign] = useState<CardDesign>(
    fixtureColorsTabShowcaseDesigns.palettesDefault
  );
  const [defaultDesign, setDefaultDesign] = useState<CardDesign>(
    fixtureColorsTabShowcaseDesigns.palettesDefault
  );
  const [linkedDesign, setLinkedDesign] = useState<CardDesign>(
    fixtureColorsTabShowcaseDesigns.linked
  );
  const [unlinkedDesign, setUnlinkedDesign] = useState<CardDesign>(
    fixtureColorsTabShowcaseDesigns.customUnlinked
  );

  const backgroundRole = fixtureColorsTemplate.colors.find(
    (role) => role.id === "background"
  )!;
  const mutedRole = fixtureColorsTemplate.colors.find(
    (role) => role.id === "foregroundMuted"
  )!;
  const accentRole = fixtureColorsTemplate.colors.find(
    (role) => role.id === "accent"
  )!;
  const foregroundRole = fixtureColorsTemplate.colors.find(
    (role) => role.id === "foreground"
  )!;

  const palettes = fixtureColorsTemplate.palettes ?? [];
  const activePaletteId = getActivePalette(fixtureColorsTemplate, palettesDesign);

  const defaultResolved = resolveColors(fixtureColorsTemplate, defaultDesign);
  const linkedResolved = resolveColors(fixtureColorsTemplate, linkedDesign);
  const unlinkedResolved = resolveColors(fixtureColorsTemplate, unlinkedDesign);
  const notUsedResolved = resolveColors(
    fixtureColorsTemplate,
    fixtureColorsTabShowcaseDesigns.notUsed
  );
  const warningResolved = resolveColors(
    fixtureColorsTemplate,
    fixtureColorsTabShowcaseDesigns.contrastWarning
  );
  const invalidResolved = resolveColors(
    fixtureColorsTemplate,
    fixtureColorsTabShowcaseDesigns.invalidHex
  );

  const warningIssues = getContrastIssues(
    fixtureColorsTemplate,
    fixtureColorsTabShowcaseDesigns.contrastWarning
  );

  return (
    <div data-testid="ds-colors-tab-showcase" className="flex flex-col gap-6">
      <Panel
        variant="subtle"
        className="flex flex-wrap items-center justify-between gap-2 border border-border"
      >
        <p className="text-xs leading-4 tracking-[-0.2px] text-text-muted">
          Colors tab showcase using{" "}
          <code className="font-mono text-text">fixture-colors</code>: Paper
          swatch cards alongside derived Palettes, Link/LinkBreak, Reset, Not
          Used, Contrast Warning header indicator, and Invalid Hex states.
        </p>
        <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
          Dev only
        </span>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ShowcaseItem
          title="Palettes row (Derived)"
          description="Rendered only when template.palettes is defined; highlights active palette."
          testId="ds-colors-palettes"
        >
          <PalettesRow
            template={fixtureColorsTemplate}
            palettes={palettes}
            activePaletteId={activePaletteId}
            onApplyPalette={(paletteId) => {
              const palette = palettes.find((item) => item.id === paletteId);
              if (!palette) return;
              setPalettesDesign({
                ...fixtureColorsTabShowcaseDesigns.palettesDefault,
                colors: { ...palette.colors },
              });
            }}
          />
        </ShowcaseItem>

        <ShowcaseItem
          title="Default independent section (Paper)"
          description="Label, bordered card, 5 preset swatches in a radiogroup (selected swatch shows ring), separate rainbow button (no selection ring), compact hex input."
          testId="ds-colors-default"
        >
          <ColorRoleSection
            role={backgroundRole}
            resolvedHex={defaultResolved.background}
            roleState={getRoleState(
              fixtureColorsTemplate,
              defaultDesign,
              "background"
            )}
            isUsed={isRoleUsed(fixtureColorsTemplate, defaultDesign, "background")}
            dormantUsage={[]}
            contrastNotices={[]}
            onSetColor={(roleId, hex) =>
              setDefaultDesign((prev) => applyRoleOverride(prev, roleId, hex))
            }
            onResetColor={(roleId) =>
              setDefaultDesign((prev) => clearRoleOverride(prev, roleId))
            }
          />
        </ShowcaseItem>

        <ShowcaseItem
          title="Linked role (Derived)"
          description="Shows Link icon + tooltip in header and muted hex input text while following Primary Text."
          testId="ds-colors-linked"
        >
          <ColorRoleSection
            role={mutedRole}
            resolvedHex={linkedResolved.foregroundMuted}
            roleState={getRoleState(
              fixtureColorsTemplate,
              linkedDesign,
              "foregroundMuted"
            )}
            linkTargetLabel={foregroundRole.label}
            isUsed={isRoleUsed(
              fixtureColorsTemplate,
              linkedDesign,
              "foregroundMuted"
            )}
            dormantUsage={[]}
            contrastNotices={[]}
            onSetColor={(roleId, hex) =>
              setLinkedDesign((prev) => applyRoleOverride(prev, roleId, hex))
            }
            onResetColor={(roleId) =>
              setLinkedDesign((prev) => clearRoleOverride(prev, roleId))
            }
          />
        </ShowcaseItem>

        <ShowcaseItem
          title="Custom / unlinked role (Derived)"
          description="Unlinked override shows LinkBreak (bold) action to re-match Primary Text; no swatch shows a ring when the custom hex matches no preset (the hex field shows the value)."
          testId="ds-colors-unlinked"
        >
          <ColorRoleSection
            role={mutedRole}
            resolvedHex={unlinkedResolved.foregroundMuted}
            roleState={getRoleState(
              fixtureColorsTemplate,
              unlinkedDesign,
              "foregroundMuted"
            )}
            linkTargetLabel={foregroundRole.label}
            isUsed={isRoleUsed(
              fixtureColorsTemplate,
              unlinkedDesign,
              "foregroundMuted"
            )}
            dormantUsage={[]}
            contrastNotices={[]}
            onSetColor={(roleId, hex) =>
              setUnlinkedDesign((prev) => applyRoleOverride(prev, roleId, hex))
            }
            onResetColor={(roleId) =>
              setUnlinkedDesign((prev) => clearRoleOverride(prev, roleId))
            }
          />
        </ShowcaseItem>

        <ShowcaseItem
          title="Not used / dimmed section (Derived)"
          description="Dimmed via --opacity-dimmed when Accent Ellipse is off; remains editable with hover/focus tooltip."
          testId="ds-colors-not-used"
        >
          <ColorRoleSection
            role={accentRole}
            resolvedHex={notUsedResolved.accent}
            roleState={getRoleState(
              fixtureColorsTemplate,
              fixtureColorsTabShowcaseDesigns.notUsed,
              "accent"
            )}
            isUsed={isRoleUsed(
              fixtureColorsTemplate,
              fixtureColorsTabShowcaseDesigns.notUsed,
              "accent"
            )}
            dormantUsage={getRoleDormantUsage(
              fixtureColorsTemplate,
              fixtureColorsTabShowcaseDesigns.notUsed,
              "accent"
            )}
            contrastNotices={[]}
            onSetColor={() => {}}
            onResetColor={() => {}}
          />
        </ShowcaseItem>

        <ShowcaseItem
          title="Contrast header indicator & Invalid hex (Derived)"
          description="Non-blocking WCAG 3:1 danger-colored Warning icon (fill) beside Reset (bold) in header (plus single-line rich error toasts on completed text picks in editor), and invalid hex error state."
          testId="ds-colors-warning-and-error"
        >
          <div className="flex flex-col gap-4">
            <ColorRoleSection
              role={foregroundRole}
              resolvedHex={warningResolved.foreground}
              roleState="custom"
              isUsed
              dormantUsage={[]}
              contrastNotices={summarizeContrastNotices(
                fixtureColorsTemplate,
                warningIssues,
                "foreground"
              )}
              onSetColor={() => {}}
              onResetColor={() => {}}
            />
            <ColorRoleSection
              role={accentRole}
              resolvedHex={invalidResolved.accent}
              roleState="custom"
              isUsed
              dormantUsage={[]}
              contrastNotices={[]}
              initialDraft="#ZZZZ"
              onSetColor={() => {}}
              onResetColor={() => {}}
            />
          </div>
        </ShowcaseItem>
      </div>
    </div>
  );
}
