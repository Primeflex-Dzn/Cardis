"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { animate, type AnimationPlaybackControls } from "motion/react";
import { cn } from "cn";
import { useTabPanelPresent } from "@/components/ui/tabs";
import {
  scaleDuration,
  tooltipMotionDefaults,
  useIsNoHover,
  useMotionTimeScale,
  usePrefersReducedMotion,
} from "@/design-system/motion";

export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";

interface TooltipCenter {
  centerX: number;
  centerY: number;
}

interface ActiveTooltipItem {
  triggerId: string;
  triggerEl: HTMLElement;
  content?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  shortcut?: React.ReactNode;
  side: TooltipSide;
  align: TooltipAlign;
  onOpenChange?: (open: boolean) => void;
}

type CloseReason = "leave" | "blur" | "hard";

interface TooltipActionsContextValue {
  popupId: string;
  requestOpen: (item: ActiveTooltipItem, immediate?: boolean) => void;
  updateActiveItem: (item: ActiveTooltipItem) => void;
  requestClose: (triggerId?: string, reason?: CloseReason) => void;
}

const TooltipActionsContext =
  React.createContext<TooltipActionsContextValue | null>(null);
const TooltipActiveIdContext = React.createContext<string | null>(null);

function getTransformOriginForSide(side: TooltipSide): string {
  switch (side) {
    case "bottom":
      return "50% 0%";
    case "left":
      return "100% 50%";
    case "right":
      return "0% 50%";
    case "top":
    default:
      return "50% 100%";
  }
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function alignCoordinate(
  start: number,
  triggerSpan: number,
  popupSpan: number,
  align: TooltipAlign
): number {
  switch (align) {
    case "start":
      return start;
    case "end":
      return start + triggerSpan - popupSpan;
    case "center":
    default:
      return start + (triggerSpan - popupSpan) / 2;
  }
}

export function computeTooltipPosition(
  triggerRect: DOMRect,
  popupWidth: number,
  popupHeight: number,
  side: TooltipSide,
  align: TooltipAlign,
  offsetPx: number,
  viewportPaddingPx: number
): { x: number; y: number; actualSide: TooltipSide } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const spaceTop = triggerRect.top - viewportPaddingPx;
  const spaceBottom = vh - triggerRect.bottom - viewportPaddingPx;
  const spaceLeft = triggerRect.left - viewportPaddingPx;
  const spaceRight = vw - triggerRect.right - viewportPaddingPx;

  let actualSide = side;
  if (side === "top" && popupHeight + offsetPx > spaceTop && spaceBottom > spaceTop) {
    actualSide = "bottom";
  } else if (
    side === "bottom" &&
    popupHeight + offsetPx > spaceBottom &&
    spaceTop > spaceBottom
  ) {
    actualSide = "top";
  } else if (
    side === "left" &&
    popupWidth + offsetPx > spaceLeft &&
    spaceRight > spaceLeft
  ) {
    actualSide = "right";
  } else if (
    side === "right" &&
    popupWidth + offsetPx > spaceRight &&
    spaceLeft > spaceRight
  ) {
    actualSide = "left";
  }

  let rawX = 0;
  let rawY = 0;

  if (actualSide === "top" || actualSide === "bottom") {
    rawX = alignCoordinate(triggerRect.left, triggerRect.width, popupWidth, align);
    rawY =
      actualSide === "top"
        ? triggerRect.top - offsetPx - popupHeight
        : triggerRect.bottom + offsetPx;

    return {
      x: clamp(rawX, viewportPaddingPx, vw - popupWidth - viewportPaddingPx),
      y: clamp(rawY, viewportPaddingPx, vh - popupHeight - viewportPaddingPx),
      actualSide,
    };
  }

  rawX =
    actualSide === "left"
      ? triggerRect.left - offsetPx - popupWidth
      : triggerRect.right + offsetPx;
  rawY = alignCoordinate(triggerRect.top, triggerRect.height, popupHeight, align);

  return {
    x: clamp(rawX, viewportPaddingPx, vw - popupWidth - viewportPaddingPx),
    y: clamp(rawY, viewportPaddingPx, vh - popupHeight - viewportPaddingPx),
    actualSide,
  };
}

export function TooltipProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const popupId = React.useId();
  const prefersReducedMotion = usePrefersReducedMotion();
  const timeScale = useMotionTimeScale();
  const isNoHover = useIsNoHover();

  const [activeItem, setActiveItem] = React.useState<ActiveTooltipItem | null>(
    null
  );

  const popupElRef = React.useRef<HTMLDivElement | null>(null);
  const activeAnimRef = React.useRef<AnimationPlaybackControls | null>(null);
  const activeItemRef = React.useRef<ActiveTooltipItem | null>(null);
  const openTimerRef = React.useRef<number | null>(null);
  const skipTimerRef = React.useRef<number | null>(null);
  const isSkipWindowRef = React.useRef(false);
  const prevCenterRef = React.useRef<TooltipCenter | null>(null);
  const animatedTriggerIdRef = React.useRef<string | null>(null);

  const clearOpenTimer = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);

  const clearSkipTimer = React.useCallback(() => {
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      clearOpenTimer();
      clearSkipTimer();
      activeAnimRef.current?.stop();
    };
  }, [clearOpenTimer, clearSkipTimer]);

  const stopPopupAnimation = React.useCallback(() => {
    if (activeAnimRef.current) {
      activeAnimRef.current.stop();
      activeAnimRef.current = null;
    }
  }, []);

  const commitOpen = React.useCallback(
    (item: ActiveTooltipItem) => {
      const current = activeItemRef.current;

      // Capture live visual center before swapping triggers mid-flight
      if (current && current.triggerId !== item.triggerId && popupElRef.current) {
        stopPopupAnimation();
        const liveRect = popupElRef.current.getBoundingClientRect();
        if (liveRect.width > 0 && liveRect.height > 0) {
          prevCenterRef.current = {
            centerX: liveRect.left + liveRect.width / 2,
            centerY: liveRect.top + liveRect.height / 2,
          };
        }
      }

      if (current && current.triggerId !== item.triggerId) {
        current.onOpenChange?.(false);
      }

      clearSkipTimer();
      isSkipWindowRef.current = true;
      activeItemRef.current = item;
      setActiveItem(item);

      if (!current || current.triggerId !== item.triggerId) {
        item.onOpenChange?.(true);
      }
    },
    [clearSkipTimer, stopPopupAnimation]
  );

  const requestOpen = React.useCallback(
    (item: ActiveTooltipItem, immediate = false) => {
      if (isNoHover) return;

      clearOpenTimer();
      const shouldOpenImmediately =
        immediate || activeItemRef.current !== null || isSkipWindowRef.current;

      if (shouldOpenImmediately) {
        commitOpen(item);
        return;
      }

      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null;
        commitOpen(item);
      }, tooltipMotionDefaults.openDelayMs);
    },
    [clearOpenTimer, commitOpen, isNoHover]
  );

  const updateActiveItem = React.useCallback((item: ActiveTooltipItem) => {
    const current = activeItemRef.current;
    if (!current || current.triggerId !== item.triggerId) return;
    if (
      current.content === item.content &&
      current.title === item.title &&
      current.description === item.description &&
      current.shortcut === item.shortcut &&
      current.side === item.side &&
      current.align === item.align
    ) {
      return;
    }
    activeItemRef.current = item;
    setActiveItem(item);
  }, []);

  const requestClose = React.useCallback(
    (triggerId?: string, reason: CloseReason = "hard") => {
      clearOpenTimer();

      const current = activeItemRef.current;
      if (!current) return;
      if (triggerId && current.triggerId !== triggerId) {
        return;
      }

      if (reason === "hard") {
        clearSkipTimer();
        isSkipWindowRef.current = false;
        prevCenterRef.current = null;
      } else {
        if (popupElRef.current) {
          const liveRect = popupElRef.current.getBoundingClientRect();
          if (liveRect.width > 0 && liveRect.height > 0) {
            prevCenterRef.current = {
              centerX: liveRect.left + liveRect.width / 2,
              centerY: liveRect.top + liveRect.height / 2,
            };
          }
        }
        clearSkipTimer();
        isSkipWindowRef.current = true;
        skipTimerRef.current = window.setTimeout(() => {
          skipTimerRef.current = null;
          isSkipWindowRef.current = false;
          prevCenterRef.current = null;
        }, tooltipMotionDefaults.skipWindowMs);
      }

      stopPopupAnimation();
      animatedTriggerIdRef.current = null;
      activeItemRef.current = null;
      setActiveItem(null);
      current.onOpenChange?.(false);
    },
    [clearOpenTimer, clearSkipTimer, stopPopupAnimation]
  );

  React.useEffect(() => {
    if (!activeItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestClose(undefined, "hard");
      }
    };
    const handleScrollOrWheel = () => {
      requestClose(undefined, "hard");
    };
    const handlePointerDown = () => {
      requestClose(undefined, "hard");
    };
    const handleWindowBlur = () => {
      requestClose(undefined, "hard");
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("scroll", handleScrollOrWheel, {
      capture: true,
      passive: true,
    });
    window.addEventListener("wheel", handleScrollOrWheel, {
      capture: true,
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      capture: true,
    });
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("scroll", handleScrollOrWheel, {
        capture: true,
      });
      window.removeEventListener("wheel", handleScrollOrWheel, {
        capture: true,
      });
      window.removeEventListener("pointerdown", handlePointerDown, {
        capture: true,
      });
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [activeItem, requestClose]);

  React.useLayoutEffect(() => {
    const el = popupElRef.current;
    if (!el || !activeItem) {
      animatedTriggerIdRef.current = null;
      return;
    }

    const triggerRect = activeItem.triggerEl.getBoundingClientRect();
    if (triggerRect.width === 0 && triggerRect.height === 0) {
      return;
    }

    stopPopupAnimation();
    el.style.transform = "none";

    const popupWidth = el.offsetWidth;
    const popupHeight = el.offsetHeight;
    const { x, y, actualSide } = computeTooltipPosition(
      triggerRect,
      popupWidth,
      popupHeight,
      activeItem.side,
      activeItem.align,
      tooltipMotionDefaults.offsetPx,
      tooltipMotionDefaults.viewportPaddingPx
    );

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.setAttribute("data-side", actualSide);
    el.style.transformOrigin = getTransformOriginForSide(actualSide);

    const nextCenter: TooltipCenter = {
      centerX: x + popupWidth / 2,
      centerY: y + popupHeight / 2,
    };

    const isSameTriggerUpdate =
      animatedTriggerIdRef.current === activeItem.triggerId;
    const startCenter = prevCenterRef.current;
    prevCenterRef.current = nextCenter;
    animatedTriggerIdRef.current = activeItem.triggerId;

    if (isSameTriggerUpdate) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    if (prefersReducedMotion) {
      el.style.transform = "none";
      if (startCenter !== null) {
        el.style.opacity = "1";
      } else {
        activeAnimRef.current = animate(
          el,
          { opacity: [0, 1] },
          {
            duration: tooltipMotionDefaults.reducedFadeDurationMs / 1000,
            ease: "linear",
            onComplete: () => {
              if (popupElRef.current === el) {
                el.style.transform = "none";
              }
            },
          }
        );
      }
      return;
    }

    if (startCenter !== null) {
      const dx = startCenter.centerX - nextCenter.centerX;
      const dy = startCenter.centerY - nextCenter.centerY;

      el.style.opacity = "1";
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
        el.style.transform = "none";
        return;
      }

      const travelSec = scaleDuration(
        tooltipMotionDefaults.travelDurationMs / 1000,
        timeScale
      );
      activeAnimRef.current = animate(
        el,
        { x: [dx, 0], y: [dy, 0] },
        {
          duration: travelSec,
          ease: [...tooltipMotionDefaults.travelEase],
          onComplete: () => {
            if (popupElRef.current === el) {
              el.style.transform = "none";
            }
          },
        }
      );
      return;
    }

    // Initial appearance: subtle scale & fade from trigger-facing edge
    const openSec = scaleDuration(
      tooltipMotionDefaults.openDurationMs / 1000,
      timeScale
    );
    activeAnimRef.current = animate(
      el,
      {
        opacity: [0, 1],
        scale: [tooltipMotionDefaults.openScale, 1],
      },
      {
        duration: openSec,
        ease: [...tooltipMotionDefaults.openEase],
        onComplete: () => {
          if (popupElRef.current === el) {
            el.style.transform = "none";
          }
        },
      }
    );
  }, [activeItem, prefersReducedMotion, stopPopupAnimation, timeScale]);

  const actionsValue = React.useMemo<TooltipActionsContextValue>(
    () => ({
      popupId,
      requestOpen,
      updateActiveItem,
      requestClose,
    }),
    [popupId, requestOpen, updateActiveItem, requestClose]
  );

  const activeTriggerId = activeItem?.triggerId ?? null;

  const hasHeaderLayout =
    activeItem !== null &&
    (activeItem.title !== undefined || activeItem.description !== undefined);

  return (
    <TooltipActionsContext.Provider value={actionsValue}>
      <TooltipActiveIdContext.Provider value={activeTriggerId}>
        {children}
        {activeItem && typeof document !== "undefined"
          ? createPortal(
              <div
                ref={popupElRef}
                id={popupId}
                role="tooltip"
                data-slot="tooltip-content"
                className={cn(
                  "pointer-events-none fixed left-0 top-0 z-50 w-max max-w-[var(--tooltip-max-width)] select-none rounded-md bg-primary px-3 py-2 font-sans text-[13px] leading-[18px] font-normal text-primary-foreground shadow-tooltip"
                )}
              >
                {hasHeaderLayout ? (
                  <div className="flex flex-col gap-0.5">
                    {(activeItem.title !== undefined ||
                      activeItem.shortcut !== undefined) && (
                      <div className="flex items-center justify-between gap-2">
                        {activeItem.title !== undefined ? (
                          <span className="font-medium leading-[18px] text-primary-foreground">
                            {activeItem.title}
                          </span>
                        ) : (
                          activeItem.content !== undefined && (
                            <span className="leading-[18px] text-primary-foreground">
                              {activeItem.content}
                            </span>
                          )
                        )}
                        {activeItem.shortcut !== undefined && (
                          <kbd className="inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-xs border border-primary-foreground/20 bg-primary-foreground/15 px-1 font-sans text-[11px] leading-none font-medium text-primary-foreground/90">
                            {activeItem.shortcut}
                          </kbd>
                        )}
                      </div>
                    )}
                    {activeItem.description !== undefined && (
                      <p className="text-xs leading-4 text-primary-foreground/75">
                        {activeItem.description}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="leading-[18px] text-primary-foreground">
                      {activeItem.content}
                    </span>
                    {activeItem.shortcut !== undefined && (
                      <kbd className="inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-xs border border-primary-foreground/20 bg-primary-foreground/15 px-1 font-sans text-[11px] leading-none font-medium text-primary-foreground/90">
                        {activeItem.shortcut}
                      </kbd>
                    )}
                  </div>
                )}
              </div>,
              document.body
            )
          : null}
      </TooltipActiveIdContext.Provider>
    </TooltipActionsContext.Provider>
  );
}

export interface TooltipProps {
  children: React.ReactElement;
  content?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  shortcut?: React.ReactNode;
  side?: TooltipSide;
  align?: TooltipAlign;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function isElementDisabled(element: React.ReactElement): boolean {
  const props = element.props as { disabled?: unknown } | null;
  return Boolean(props && props.disabled === true);
}

interface TriggerHandlersProps {
  "aria-describedby"?: string;
  onPointerEnter?: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerDown?: (event: React.PointerEvent<HTMLElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLElement>) => void;
}

export function Tooltip({
  children,
  content,
  title,
  description,
  shortcut,
  side = "top",
  align = "center",
  disabled = false,
  open,
  onOpenChange,
}: TooltipProps) {
  const actions = React.useContext(TooltipActionsContext);
  const activeTriggerId = React.useContext(TooltipActiveIdContext);
  const triggerId = React.useId();
  const isPanelPresent = useTabPanelPresent();
  const triggerElRef = React.useRef<HTMLElement | null>(null);
  const onOpenChangeRef = React.useRef(onOpenChange);

  React.useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const stableOnOpenChange = React.useCallback((nextOpen: boolean) => {
    onOpenChangeRef.current?.(nextOpen);
  }, []);

  const hasContent =
    (content !== undefined && content !== null && content !== "") ||
    (title !== undefined && title !== null && title !== "") ||
    (description !== undefined && description !== null && description !== "");

  const effectiveDisabled = disabled || !hasContent || !actions;

  const isActive = activeTriggerId === triggerId;

  const buildItem = React.useCallback(
    (el: HTMLElement): ActiveTooltipItem => ({
      triggerId,
      triggerEl: el,
      content,
      title,
      description,
      shortcut,
      side,
      align,
      onOpenChange: stableOnOpenChange,
    }),
    [
      triggerId,
      content,
      title,
      description,
      shortcut,
      side,
      align,
      stableOnOpenChange,
    ]
  );

  // Update active tooltip content/placement live while already open
  React.useEffect(() => {
    if (!actions || !isActive) return;
    if (effectiveDisabled) {
      actions.requestClose(triggerId, "hard");
      return;
    }
    if (triggerElRef.current) {
      actions.updateActiveItem(buildItem(triggerElRef.current));
    }
  }, [actions, isActive, effectiveDisabled, buildItem, triggerId]);

  React.useEffect(() => {
    if (!isPanelPresent) {
      actions?.requestClose(triggerId, "hard");
    }
  }, [isPanelPresent, actions, triggerId]);

  const prevOpenRef = React.useRef<boolean | undefined>(open);

  React.useEffect(() => {
    const prevOpen = prevOpenRef.current;
    prevOpenRef.current = open;
    if (open === undefined || !actions) return;
    if (open && prevOpen !== true && !effectiveDisabled && triggerElRef.current) {
      actions.requestOpen(buildItem(triggerElRef.current), true);
    } else if (!open && prevOpen === true) {
      actions.requestClose(triggerId, "hard");
    }
  }, [open, effectiveDisabled, actions, buildItem, triggerId]);

  React.useEffect(() => {
    return () => {
      actions?.requestClose(triggerId, "hard");
    };
  }, [actions, triggerId]);

  const assignTriggerElement = React.useCallback((node: HTMLElement | null) => {
    triggerElRef.current = node;
  }, []);

  if (!actions) {
    return children;
  }

  const childDisabled =
    React.isValidElement(children) && isElementDisabled(children);

  // Disabled native controls swallow hover and focus; wrap them in a focusable element.
  const triggerElement = childDisabled ? (
    <span
      tabIndex={0}
      className="inline-flex cursor-not-allowed rounded-md outline-none focus-visible:shadow-input-focus"
    >
      {children}
    </span>
  ) : (
    children
  );

  const existingProps = (triggerElement.props ?? {}) as TriggerHandlersProps;

  const existingDescribedBy = existingProps["aria-describedby"];
  const mergedDescribedBy =
    isActive && !effectiveDisabled
      ? existingDescribedBy
        ? `${existingDescribedBy} ${actions.popupId}`
        : actions.popupId
      : existingDescribedBy;

  return React.cloneElement(triggerElement, {
    ref: assignTriggerElement,
    "aria-describedby": mergedDescribedBy,
    onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
      existingProps.onPointerEnter?.(event);
      if (effectiveDisabled || event.pointerType === "touch") return;
      const el = event.currentTarget;
      triggerElRef.current = el;
      actions.requestOpen(buildItem(el));
    },
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
      existingProps.onPointerLeave?.(event);
      if (event.pointerType === "touch") return;
      actions.requestClose(triggerId, "leave");
    },
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      existingProps.onPointerDown?.(event);
      actions.requestClose(triggerId, "hard");
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      existingProps.onFocus?.(event);
      if (effectiveDisabled) return;
      const el = event.currentTarget;
      triggerElRef.current = el;
      if (el.matches(":focus-visible")) {
        actions.requestOpen(buildItem(el));
      }
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      existingProps.onBlur?.(event);
      actions.requestClose(triggerId, "blur");
    },
  } as Partial<TriggerHandlersProps> & React.RefAttributes<HTMLElement>);
}
