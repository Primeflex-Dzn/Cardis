"use client";

import { ScaledCard } from "@/components/card/CardRenderer";
import { Panel } from "@/components/ui/panel";
import {
  getActivePalette,
  getContrastIssues,
  getRoleState,
  getRoleUsage,
  isRoleUsed,
  resolveColors,
} from "@/lib/colors";
import {
  fixtureColorDemoVariants,
  fixtureColorsTemplate,
} from "@/templates/fixtures/fixture-colors";

export function TemplateEngineShowcase() {
  return (
    <div className="flex flex-col gap-6">
      <Panel
        variant="subtle"
        className="flex flex-wrap items-center justify-between gap-2 border border-border"
      >
        <p className="text-xs leading-4 tracking-[-0.2px] text-text-muted">
          Dev-only fixture template (
          <code className="font-mono text-text">fixture-colors</code>): tests
          open color roles, opacity-blended links,{" "}
          <code className="font-mono text-text">ShapeLayer</code> (rect &amp;
          ellipse), two-slot SVG tinting (
          <code className="font-mono text-text">duo.svg</code>), role usage
          tracking, palettes, and WCAG 3:1 contrast checks.
        </p>
        <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
          Dev only
        </span>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {fixtureColorDemoVariants.map((variant) => {
          const resolved = resolveColors(fixtureColorsTemplate, variant.design);
          const activePalette = getActivePalette(
            fixtureColorsTemplate,
            variant.design
          );
          const contrastIssues = getContrastIssues(
            fixtureColorsTemplate,
            variant.design
          );
          const accentUsage = getRoleUsage(
            fixtureColorsTemplate,
            variant.design,
            "accent"
          );
          const highlightUsage = getRoleUsage(
            fixtureColorsTemplate,
            variant.design,
            "highlight"
          );
          const highlightUsed = isRoleUsed(
            fixtureColorsTemplate,
            variant.design,
            "highlight"
          );
          const accentUsed = isRoleUsed(
            fixtureColorsTemplate,
            variant.design,
            "accent"
          );

          return (
            <Panel
              key={variant.id}
              variant="surface"
              data-testid={`ds-engine-variant-${variant.id}`}
              className="flex flex-col gap-3 border border-border"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
                    {variant.label}
                  </h3>
                  <p className="text-xs leading-4 text-text-muted">
                    {variant.description}
                  </p>
                </div>
                {activePalette ? (
                  <span className="shrink-0 rounded-xs bg-surface-muted px-1.5 py-0.5 text-[10px] leading-3 font-medium text-text">
                    Palette: {activePalette}
                  </span>
                ) : null}
              </div>

              <div className="overflow-hidden rounded-md border border-border">
                <ScaledCard
                  template={fixtureColorsTemplate}
                  design={variant.design}
                  side="front"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {fixtureColorsTemplate.colors.map((role) => {
                  const hex = resolved[role.id];
                  const state = getRoleState(
                    fixtureColorsTemplate,
                    variant.design,
                    role.id
                  );
                  return (
                    <div
                      key={role.id}
                      className="flex items-center gap-1.5 rounded-sm border border-border bg-surface-subtle px-2 py-1 text-[11px]"
                    >
                      <span
                        className="size-3 shrink-0 rounded-xs border border-border"
                        style={{ backgroundColor: hex }}
                      />
                      <code className="font-mono text-text">{role.id}</code>
                      <code className="font-mono text-text-muted">{hex}</code>
                      <span className="rounded-xs bg-surface px-1 py-0.5 text-[10px] text-text-muted">
                        {state}
                      </span>
                    </div>
                  );
                })}
              </div>

              {variant.id === "ellipse-off" ? (
                <div
                  data-testid="ds-engine-usage-report"
                  className="rounded-md border border-border bg-surface-subtle p-2.5 text-xs text-text-muted"
                >
                  <span className="font-medium text-text">Usage report: </span>
                  <span>
                    accent ({accentUsage.length} layers, used:{" "}
                    {String(accentUsed)}) · highlight ({highlightUsage.length}{" "}
                    layers, used: {String(highlightUsed)})
                  </span>
                </div>
              ) : null}

              {variant.id === "low-contrast" ? (
                <div
                  data-testid="ds-engine-contrast-report"
                  className="flex flex-col gap-1 rounded-md border border-border bg-surface-subtle p-2.5 text-xs text-text-muted"
                >
                  <span className="font-medium text-danger">
                    Contrast issues (&lt; 3:1): {contrastIssues.length}
                  </span>
                  {contrastIssues.map((issue) => (
                    <code
                      key={`${issue.side}-${issue.layerId}-${issue.roleId}`}
                      className="font-mono text-[11px] text-text"
                    >
                      {issue.side}.{issue.layerId} ({issue.roleId} on{" "}
                      {issue.against}): {issue.ratio.toFixed(2)}:1
                    </code>
                  ))}
                </div>
              ) : null}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
