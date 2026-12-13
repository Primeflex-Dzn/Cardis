"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  Link as LinkIcon,
  LinkBreak,
  Warning,
} from "@phosphor-icons/react";
import { HexColorPicker } from "react-colorful";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { useTabPanelPresent } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toastMotionDefaults } from "@/design-system/motion";
import {
  DEFAULT_COLOR_SUGGESTIONS,
  formatTextLegibilityToasts,
  getActivePalette,
  getContrastIssues,
  getRelativeLuminance,
  getRoleDormantUsage,
  getRoleState,
  getTextLegibilityIssuesForPick,
  isRoleUsed,
  isSameColor,
  normalizeHex,
  resolveColors,
  type ColorRoleState,
  type ContrastIssue,
  type DormantRoleUsageEntry,
} from "@/lib/colors";
import type {
  ColorRole,
  ColorRoleId,
  HexColor,
  Layer,
  Template,
  TemplatePalette,
} from "@/lib/template-schema";
import { useDesignStore } from "@/store/design-store";
import { findTemplateLayer } from "@/templates";

function parseHexInput(raw: string): HexColor | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return normalizeHex(withHash);
}

function joinQuotedLabels(labels: string[]): string {
  if (labels.length === 0) return "";
  if (labels.length === 1) return `“${labels[0]}”`;
  if (labels.length === 2) return `“${labels[0]}” and “${labels[1]}”`;
  const remaining = labels.length - 2;
  return `“${labels[0]}”, “${labels[1]}”, and ${remaining} more`;
}

function formatNotUsedMessage(dormant: DormantRoleUsageEntry[]): string {
  if (dormant.length === 0) {
    return "Not used on this card right now.";
  }

  const labels = dormant.map((entry) => entry.label);
  const allToggledOff = dormant.every(
    (entry) => entry.reason === "toggled off"
  );
  if (allToggledOff) {
    return `Not used on this card right now. Turn on ${joinQuotedLabels(labels)} to see this color.`;
  }

  const allEmptyText = dormant.every((entry) => entry.reason === "empty text");
  if (allEmptyText) {
    const verb = labels.length === 1 ? "is" : "are";
    return `Not used right now: ${joinQuotedLabels(labels)} ${verb} empty.`;
  }

  const verb = labels.length === 1 ? "is" : "are";
  return `Not used right now: ${joinQuotedLabels(labels)} ${verb} hidden or empty.`;
}

export interface RoleContrastNotice {
  against: ColorRoleId;
  againstLabel: string;
  hasTextLayer: boolean;
}

export function summarizeContrastNotices(
  template: Template,
  issues: ContrastIssue[],
  roleId: ColorRoleId
): RoleContrastNotice[] {
  const byAgainst = new Map<ColorRoleId, RoleContrastNotice>();
  for (const issue of issues) {
    if (issue.roleId !== roleId) continue;
    const layer = findTemplateLayer(template, issue.layerId);
    const isText = layer?.type === "text";
    const existing = byAgainst.get(issue.against);
    if (existing) {
      if (isText) {
        existing.hasTextLayer = true;
      }
      continue;
    }
    const againstLabel =
      template.colors.find((role) => role.id === issue.against)?.label ??
      issue.against;
    byAgainst.set(issue.against, {
      against: issue.against,
      againstLabel,
      hasTextLayer: isText,
    });
  }
  return [...byAgainst.values()];
}

export interface PalettesRowProps {
  template: Template;
  palettes: TemplatePalette[];
  activePaletteId: string | null;
  onApplyPalette: (paletteId: string) => void;
}

export function PalettesRow({
  template,
  palettes,
  activePaletteId,
  onApplyPalette,
}: PalettesRowProps) {
  return (
    <div
      data-testid="colors-palettes-row"
      className="flex flex-col gap-2.5"
    >
      <span className="text-xs leading-4 font-normal text-text-muted">
        Palettes
      </span>
      <div className="flex flex-wrap gap-1.5">
        {palettes.map((palette) => {
          const isActive = activePaletteId === palette.id;
          const swatchColors = template.colors
            .slice(0, 4)
            .map((role) => palette.colors[role.id])
            .filter((hex): hex is HexColor => Boolean(hex));

          return (
            <button
              key={palette.id}
              type="button"
              data-testid={`palette-chip-${palette.id}`}
              aria-pressed={isActive}
              onClick={() => onApplyPalette(palette.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[13px] leading-5 font-medium tracking-[-0.2px] transition-[border-color,background-color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] outline-none focus-visible:border-input-focus-border focus-visible:shadow-input-focus motion-reduce:transition-none",
                isActive
                  ? "border-text bg-surface-muted text-text shadow-segment"
                  : "border-border bg-surface text-text-muted hover:text-text"
              )}
            >
              <span className="flex items-center -space-x-1" aria-hidden="true">
                {swatchColors.map((hex, index) => (
                  <span
                    key={`${palette.id}-${index}`}
                    className="size-3 rounded-pill border border-surface"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </span>
              <span>{palette.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface ColorRoleSectionProps {
  role: ColorRole;
  resolvedHex: HexColor;
  roleState: ColorRoleState;
  linkTargetLabel?: string;
  isUsed: boolean;
  dormantUsage: DormantRoleUsageEntry[];
  contrastNotices: RoleContrastNotice[];
  initialDraft?: string | null;
  onSetColor: (roleId: ColorRoleId, hex: HexColor) => void;
  onResetColor: (roleId: ColorRoleId) => void;
  onPickComplete?: (roleId: ColorRoleId) => void;
}

export function ColorRoleSection({
  role,
  resolvedHex,
  roleState,
  linkTargetLabel,
  isUsed,
  dormantUsage,
  contrastNotices,
  initialDraft = null,
  onSetColor,
  onResetColor,
  onPickComplete,
}: ColorRoleSectionProps) {
  const [draft, setDraft] = useState<string | null>(initialDraft);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [sectionHovered, setSectionHovered] = useState(false);
  const [sectionFocused, setSectionFocused] = useState(false);
  const [notUsedTooltipOpen, setNotUsedTooltipOpen] = useState(false);
  const [headerTooltipOpen, setHeaderTooltipOpen] = useState(false);

  const swatchRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rainbowRef = useRef<HTMLButtonElement | null>(null);
  const hexSettleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hexPendingCheckRef = useRef(false);
  const pickerKeyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pickerDraggingRef = useRef(false);
  const pickerChangedDuringDragRef = useRef(false);
  const pickerReleaseCleanupRef = useRef<(() => void) | null>(null);

  const suggestions: readonly HexColor[] =
    role.suggestions && role.suggestions.length > 0
      ? role.suggestions
      : DEFAULT_COLOR_SUGGESTIONS;

  const matchedPresetIndex = suggestions.findIndex((preset) =>
    isSameColor(preset, resolvedHex)
  );
  const isCustomSelected = matchedPresetIndex === -1;
  const totalRadios = suggestions.length + 1;

  const inputDisplayValue = draft ?? resolvedHex;
  const isInputInvalid =
    draft !== null && parseHexInput(draft) === null;

  const inputId = `color-hex-${role.id}`;
  const isLinkedRole = "link" in role;
  const targetName = linkTargetLabel ?? (isLinkedRole ? role.link.to : "");
  const notUsedMessage = useMemo(
    () => formatNotUsedMessage(dormantUsage),
    [dormantUsage]
  );
  const contrastWarningText = useMemo(
    () =>
      contrastNotices
        .map((notice) =>
          notice.hasTextLayer
            ? `Text in this color may be hard to read on ${notice.againstLabel}.`
            : `This color may be hard to see against ${notice.againstLabel}.`
        )
        .join(" "),
    [contrastNotices]
  );

  const isPanelPresent = useTabPanelPresent();

  const showNotUsedTooltip =
    isPanelPresent &&
    !isUsed &&
    !popoverOpen &&
    !headerTooltipOpen &&
    (sectionHovered || sectionFocused || notUsedTooltipOpen);

  const cancelHexPending = useCallback(() => {
    if (hexSettleTimerRef.current !== null) {
      clearTimeout(hexSettleTimerRef.current);
      hexSettleTimerRef.current = null;
    }
    hexPendingCheckRef.current = false;
  }, []);

  const flushHexPending = useCallback(() => {
    if (hexSettleTimerRef.current !== null) {
      clearTimeout(hexSettleTimerRef.current);
      hexSettleTimerRef.current = null;
    }
    if (hexPendingCheckRef.current) {
      hexPendingCheckRef.current = false;
      onPickComplete?.(role.id);
    }
  }, [onPickComplete, role.id]);

  const scheduleHexPending = useCallback(() => {
    if (hexSettleTimerRef.current !== null) {
      clearTimeout(hexSettleTimerRef.current);
    }
    hexSettleTimerRef.current = setTimeout(() => {
      hexSettleTimerRef.current = null;
      if (hexPendingCheckRef.current) {
        hexPendingCheckRef.current = false;
        onPickComplete?.(role.id);
      }
    }, toastMotionDefaults.contrastSettleMs);
  }, [onPickComplete, role.id]);

  const endPickerDrag = useCallback(() => {
    if (pickerReleaseCleanupRef.current) {
      pickerReleaseCleanupRef.current();
      pickerReleaseCleanupRef.current = null;
    }
    const hadChange = pickerChangedDuringDragRef.current;
    pickerDraggingRef.current = false;
    pickerChangedDuringDragRef.current = false;
    if (hadChange) {
      onPickComplete?.(role.id);
    }
  }, [onPickComplete, role.id]);

  const startPickerDrag = useCallback(() => {
    if (pickerDraggingRef.current) return;
    if (pickerKeyTimerRef.current !== null) {
      clearTimeout(pickerKeyTimerRef.current);
      pickerKeyTimerRef.current = null;
    }
    cancelHexPending();
    pickerDraggingRef.current = true;
    pickerChangedDuringDragRef.current = false;

    const onRelease = () => endPickerDrag();
    window.addEventListener("pointerup", onRelease);
    window.addEventListener("pointercancel", onRelease);
    window.addEventListener("touchend", onRelease);
    window.addEventListener("touchcancel", onRelease);
    window.addEventListener("mouseup", onRelease);
    pickerReleaseCleanupRef.current = () => {
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointercancel", onRelease);
      window.removeEventListener("touchend", onRelease);
      window.removeEventListener("touchcancel", onRelease);
      window.removeEventListener("mouseup", onRelease);
    };
  }, [cancelHexPending, endPickerDrag]);

  useEffect(() => {
    return () => {
      if (hexSettleTimerRef.current !== null) {
        clearTimeout(hexSettleTimerRef.current);
      }
      if (pickerKeyTimerRef.current !== null) {
        clearTimeout(pickerKeyTimerRef.current);
      }
      if (pickerReleaseCleanupRef.current) {
        pickerReleaseCleanupRef.current();
        pickerReleaseCleanupRef.current = null;
      }
    };
  }, []);

  const handleRadioKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let delta = 0;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      delta = 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      delta = -1;
    } else if (event.key === "Home") {
      delta = -index;
    } else if (event.key === "End") {
      delta = totalRadios - 1 - index;
    } else {
      return;
    }

    event.preventDefault();
    const nextIndex = (index + delta + totalRadios) % totalRadios;
    const targetButton =
      nextIndex === suggestions.length
        ? rainbowRef.current
        : swatchRefs.current[nextIndex];
    targetButton?.focus();

    if (nextIndex < suggestions.length) {
      cancelHexPending();
      setDraft(null);
      onSetColor(role.id, suggestions[nextIndex]);
      onPickComplete?.(role.id);
    }
  };

  const getSelectionRingStyle = (ringHex: HexColor) => {
    const outerColor =
      getRelativeLuminance(ringHex) > 0.88 ? "var(--text-muted)" : ringHex;
    return `0 0 0 var(--swatch-ring-offset) var(--surface), 0 0 0 var(--swatch-ring-width) ${outerColor}`;
  };

  const renderSectionLabel = () => {
    if (isUsed) {
      return (
        <label
          htmlFor={inputId}
          className="text-xs leading-4 font-normal text-text-muted"
        >
          {role.label}
        </label>
      );
    }

    return (
      <Tooltip
        open={showNotUsedTooltip}
        onOpenChange={(open) => setNotUsedTooltipOpen(open)}
      >
        <TooltipTrigger
          render={
            <button
              type="button"
              data-testid={`color-not-used-trigger-${role.id}`}
              className="cursor-help rounded-xs text-left text-xs leading-4 font-normal text-text-muted outline-none focus-visible:text-text focus-visible:underline"
            >
              {role.label}
            </button>
          }
        />
        <TooltipContent side="top" align="start">
          {notUsedMessage}
        </TooltipContent>
      </Tooltip>
    );
  };

  return (
    <section
      data-color-role={role.id}
      data-role-state={roleState}
      data-role-used={String(isUsed)}
      onMouseEnter={() => {
        if (!isUsed) setSectionHovered(true);
      }}
      onMouseLeave={() => {
        setSectionHovered(false);
        setNotUsedTooltipOpen(false);
      }}
      onFocus={() => {
        if (!isUsed) setSectionFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setSectionFocused(false);
          setNotUsedTooltipOpen(false);
        }
      }}
      className={cn(
        "flex flex-col gap-2.5 transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none",
        !isUsed && "opacity-[var(--opacity-dimmed)]"
      )}
    >
      <div className="flex min-h-4 items-center justify-between gap-2">
        {renderSectionLabel()}

        <div className="flex items-center gap-1">
          {contrastNotices.length > 0 ? (
            <Tooltip onOpenChange={setHeaderTooltipOpen}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    data-testid={`color-contrast-indicator-${role.id}`}
                    aria-label={contrastWarningText}
                    className="inline-flex size-5 cursor-help items-center justify-center rounded-xs text-warning transition-colors duration-[var(--motion-duration-fast)] hover:bg-warning-soft outline-none focus-visible:shadow-input-focus motion-reduce:transition-none"
                  >
                    <Warning size={14} weight="bold" aria-hidden="true" />
                  </button>
                }
              />
              <TooltipContent side="top" align="end">
                {contrastWarningText}
              </TooltipContent>
            </Tooltip>
          ) : null}

          {isLinkedRole && roleState === "linked" ? (
            <Tooltip onOpenChange={setHeaderTooltipOpen}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    data-testid={`color-link-status-${role.id}`}
                    aria-label={`Linked to ${targetName}. This color follows it automatically.`}
                    className="inline-flex size-5 items-center justify-center rounded-xs text-text-muted transition-colors duration-[var(--motion-duration-fast)] hover:bg-surface-muted hover:text-text outline-none focus-visible:shadow-input-focus motion-reduce:transition-none"
                  >
                    <LinkIcon size={14} weight="bold" aria-hidden="true" />
                  </button>
                }
              />
              <TooltipContent side="top" align="end">
                {`Linked to ${targetName}. This color follows it automatically. Pick a different color to unlink.`}
              </TooltipContent>
            </Tooltip>
          ) : null}

          {isLinkedRole && roleState === "custom" ? (
            <Tooltip onOpenChange={setHeaderTooltipOpen}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    data-testid={`color-relink-${role.id}`}
                    aria-label={`Relink ${role.label} to ${targetName}`}
                    onClick={() => {
                      cancelHexPending();
                      setDraft(null);
                      onResetColor(role.id);
                      onPickComplete?.(role.id);
                    }}
                    className="inline-flex size-5 cursor-pointer items-center justify-center rounded-xs text-text transition-colors duration-[var(--motion-duration-fast)] hover:bg-surface-muted outline-none focus-visible:shadow-input-focus motion-reduce:transition-none"
                  >
                    <LinkBreak size={14} weight="bold" aria-hidden="true" />
                  </button>
                }
              />
              <TooltipContent side="top" align="end">
                {`Custom color. Click to match ${targetName} again.`}
              </TooltipContent>
            </Tooltip>
          ) : null}

          {!isLinkedRole && roleState === "custom" ? (
            <Tooltip onOpenChange={setHeaderTooltipOpen}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    data-testid={`color-reset-${role.id}`}
                    aria-label={`Reset ${role.label} to default`}
                    onClick={() => {
                      cancelHexPending();
                      setDraft(null);
                      onResetColor(role.id);
                      onPickComplete?.(role.id);
                    }}
                    className="inline-flex size-5 cursor-pointer items-center justify-center rounded-xs text-text-muted transition-colors duration-[var(--motion-duration-fast)] hover:bg-surface-muted hover:text-text outline-none focus-visible:shadow-input-focus motion-reduce:transition-none"
                  >
                    <ArrowCounterClockwise
                      size={14}
                      weight="bold"
                      aria-hidden="true"
                    />
                  </button>
                }
              />
              <TooltipContent side="top" align="end">
                Reset to default
              </TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="shrink-0 text-[13px] leading-5 font-medium tracking-[-0.2px] text-text-muted">
            Pick color
          </span>

          <div
            role="radiogroup"
            aria-label={`${role.label} presets`}
            className="flex items-center gap-1"
          >
            {suggestions.map((hex, index) => {
              const normalizedPreset = normalizeHex(hex) ?? hex;
              const isSelected = matchedPresetIndex === index;

              return (
                <button
                  key={`${role.id}-${normalizedPreset}-${index}`}
                  ref={(el) => {
                    swatchRefs.current[index] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${role.label} ${normalizedPreset}`}
                  tabIndex={isSelected ? 0 : -1}
                  data-swatch-hex={normalizedPreset}
                  onClick={() => {
                    cancelHexPending();
                    setDraft(null);
                    onSetColor(role.id, normalizedPreset);
                    onPickComplete?.(role.id);
                  }}
                  onKeyDown={(event) => handleRadioKeyDown(event, index)}
                  className="size-[var(--swatch-size)] shrink-0 cursor-pointer rounded-sm transition-[box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent motion-reduce:transition-none"
                  style={{
                    backgroundColor: normalizedPreset,
                    boxShadow: isSelected
                      ? getSelectionRingStyle(normalizedPreset)
                      : undefined,
                  }}
                />
              );
            })}

            <Popover
              open={popoverOpen}
              onOpenChange={(nextOpen) => {
                setPopoverOpen(nextOpen);
                if (!nextOpen && pickerKeyTimerRef.current !== null) {
                  clearTimeout(pickerKeyTimerRef.current);
                  pickerKeyTimerRef.current = null;
                  onPickComplete?.(role.id);
                }
              }}
            >
              <PopoverTrigger
                render={
                  <button
                    ref={rainbowRef}
                    type="button"
                    role="radio"
                    data-testid={`color-rainbow-swatch-${role.id}`}
                    aria-checked={isCustomSelected}
                    aria-label={`${role.label} custom color (${resolvedHex})`}
                    tabIndex={isCustomSelected ? 0 : -1}
                    onKeyDown={(event) =>
                      handleRadioKeyDown(event, suggestions.length)
                    }
                    className="size-[var(--swatch-size)] shrink-0 cursor-pointer rounded-sm transition-[box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent motion-reduce:transition-none"
                    style={{
                      backgroundImage: "var(--swatch-rainbow-gradient)",
                      boxShadow: isCustomSelected
                        ? getSelectionRingStyle(resolvedHex)
                        : undefined,
                    }}
                  />
                }
              />
              <PopoverContent
                side="bottom"
                align="end"
                finalFocus={rainbowRef}
                data-testid={`color-picker-popover-${role.id}`}
                className="flex flex-col gap-2"
              >
                <div
                  onPointerDownCapture={startPickerDrag}
                  onTouchStartCapture={startPickerDrag}
                >
                  <HexColorPicker
                    color={resolvedHex}
                    onChange={(nextHex) => {
                      setDraft(null);
                      const normalized = normalizeHex(nextHex);
                      if (!normalized) return;
                      onSetColor(role.id, normalized);
                      if (pickerDraggingRef.current) {
                        pickerChangedDuringDragRef.current = true;
                        return;
                      }
                      if (pickerKeyTimerRef.current !== null) {
                        clearTimeout(pickerKeyTimerRef.current);
                      }
                      pickerKeyTimerRef.current = setTimeout(() => {
                        pickerKeyTimerRef.current = null;
                        onPickComplete?.(role.id);
                      }, toastMotionDefaults.contrastSettleMs);
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs leading-4 text-text-muted">
                  <span>{role.label}</span>
                  <code className="font-mono text-text">{resolvedHex}</code>
                </div>
              </PopoverContent>
            </Popover>
        </div>

        <div className="h-px w-full bg-border" aria-hidden="true" />

        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="shrink-0 text-[13px] leading-5 font-medium tracking-[-0.2px] text-text-muted"
          >
            Hex code
          </label>
          <Input
            id={inputId}
            inputSize="compact"
            spellCheck={false}
            autoComplete="off"
            value={inputDisplayValue}
            aria-invalid={isInputInvalid || undefined}
            data-state={isInputInvalid ? "error" : undefined}
            onChange={(event) => {
              const nextRaw = event.target.value;
              setDraft(nextRaw);
              const parsed = parseHexInput(nextRaw);
              if (parsed !== null) {
                onSetColor(role.id, parsed);
                hexPendingCheckRef.current = true;
                scheduleHexPending();
              } else if (hexPendingCheckRef.current) {
                scheduleHexPending();
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                flushHexPending();
              }
            }}
            onBlur={() => {
              flushHexPending();
              setDraft(null);
            }}
            className={cn(
              "w-[var(--hex-input-width)] px-2.5",
              isLinkedRole && roleState === "linked"
                ? "text-text-muted"
                : "text-text"
            )}
          />
        </div>
      </div>
    </section>
  );
}

interface ColorsTabProps {
  template: Template;
}

export function ColorsTab({ template }: ColorsTabProps) {
  const design = useDesignStore((state) => state.design);
  const setColor = useDesignStore((state) => state.setColor);
  const resetColor = useDesignStore((state) => state.resetColor);
  const applyPalette = useDesignStore((state) => state.applyPalette);
  const setVisibility = useDesignStore((state) => state.setVisibility);

  const resolvedColors = useMemo(
    () => resolveColors(template, design),
    [template, design]
  );
  const contrastIssues = useMemo(
    () => getContrastIssues(template, design),
    [template, design]
  );
  const activePaletteId = useMemo(
    () => getActivePalette(template, design),
    [template, design]
  );

  const roleLabelsById = useMemo(() => {
    const map = new Map<ColorRoleId, string>();
    for (const role of template.colors) {
      map.set(role.id, role.label);
    }
    return map;
  }, [template]);

  const emitPickLegibilityToasts = useCallback(
    (pickedRoleIds: ColorRoleId | readonly ColorRoleId[]) => {
      const latestDesign = useDesignStore.getState().design;
      const issues = getTextLegibilityIssuesForPick(
        template,
        latestDesign,
        pickedRoleIds
      );
      const notices = formatTextLegibilityToasts(template, issues);
      for (const notice of notices) {
        toast.error({
          title: notice.title,
          description: notice.description,
        });
      }
    },
    [template]
  );

  const handleSetColor = useCallback(
    (roleId: ColorRoleId, hex: HexColor) => {
      setColor(roleId, hex);
    },
    [setColor]
  );

  const handleResetColor = useCallback(
    (roleId: ColorRoleId) => {
      resetColor(roleId);
    },
    [resetColor]
  );

  const handleApplyPalette = useCallback(
    (paletteId: string) => {
      const palette = template.palettes?.find((item) => item.id === paletteId);
      applyPalette(paletteId);
      if (palette) {
        emitPickLegibilityToasts(Object.keys(palette.colors));
      }
    },
    [applyPalette, emitPickLegibilityToasts, template]
  );

  return (
    <div data-testid="colors-tab-form" className="flex flex-col gap-4">
      {template.palettes && template.palettes.length > 0 ? (
        <PalettesRow
          template={template}
          palettes={template.palettes}
          activePaletteId={activePaletteId}
          onApplyPalette={handleApplyPalette}
        />
      ) : null}

      {template.colors.map((role) => {
        const resolvedHex = resolvedColors[role.id];
        const roleState = getRoleState(template, design, role.id);
        const isUsed = isRoleUsed(template, design, role.id);
        const dormantUsage = isUsed
          ? []
          : getRoleDormantUsage(template, design, role.id);
        const contrastNotices = summarizeContrastNotices(
          template,
          contrastIssues,
          role.id
        );
        const linkTargetLabel =
          "link" in role ? roleLabelsById.get(role.link.to) : undefined;

        return (
          <ColorRoleSection
            key={role.id}
            role={role}
            resolvedHex={resolvedHex}
            roleState={roleState}
            linkTargetLabel={linkTargetLabel}
            isUsed={isUsed}
            dormantUsage={dormantUsage}
            contrastNotices={contrastNotices}
            onSetColor={handleSetColor}
            onResetColor={handleResetColor}
            onPickComplete={emitPickLegibilityToasts}
          />
        );
      })}

      {process.env.NODE_ENV === "development" ? (
        <DevLayerVisibilityControls
          template={template}
          visibility={design.visibility}
          onToggle={(layerId, visible) => setVisibility(layerId, visible)}
        />
      ) : null}
    </div>
  );
}

interface ToggleableNonTextLayerItem {
  layer: Layer;
  side: "front" | "back";
}

function collectToggleableNonTextLayers(
  layers: Layer[],
  side: "front" | "back",
  acc: ToggleableNonTextLayerItem[]
): void {
  for (const layer of layers) {
    if (layer.type !== "text" && layer.toggleable) {
      acc.push({ layer, side });
    }
    if (layer.type === "stack") {
      collectToggleableNonTextLayers(layer.children, side, acc);
    }
  }
}

function DevLayerVisibilityControls({
  template,
  visibility,
  onToggle,
}: {
  template: Template;
  visibility: Partial<Record<string, boolean>>;
  onToggle: (layerId: string, visible: boolean) => void;
}) {
  const items: ToggleableNonTextLayerItem[] = [];
  collectToggleableNonTextLayers(template.sides.front.layers, "front", items);
  collectToggleableNonTextLayers(template.sides.back.layers, "back", items);

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      data-testid="dev-layers-section"
      className="flex flex-col gap-2 rounded-lg border border-border bg-surface-subtle p-3"
    >
      <span className="text-xs leading-4 font-medium tracking-[-0.2px] text-text-muted">
        Dev: layers
      </span>
      <div className="flex flex-col gap-2">
        {items.map(({ layer, side }) => {
          const checked = visibility[layer.id] ?? layer.visible;
          return (
            <div
              key={`${side}:${layer.id}`}
              className="flex items-center justify-between gap-2"
            >
              <span className="text-xs leading-4 text-text">
                {layer.label}
              </span>
              <Switch
                size="sm"
                data-testid={`dev-layer-switch-${layer.id}`}
                checked={checked}
                onCheckedChange={(next) => onToggle(layer.id, next)}
                aria-label={`Dev toggle ${layer.label}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
