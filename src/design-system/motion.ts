"use client";

import { useSyncExternalStore } from "react";
import type { TokenStatus } from "./tokens";

export const DEV_SLOW_MOTION_SCALE = 5;

export const motionDurations = {
  fast: 150,
  base: 250,
  slow: 450,
} as const;

export const motionDurationsSec = {
  fast: motionDurations.fast / 1000,
  base: motionDurations.base / 1000,
  slow: motionDurations.slow / 1000,
} as const;

export const motionEasings = {
  standard: [0.2, 0, 0, 1] as const,
  soft: [0.16, 1, 0.3, 1] as const,
} as const;

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export const motionSprings = {
  snappy: { stiffness: 500, damping: 38, mass: 1 },
  smooth: { stiffness: 260, damping: 28, mass: 1 },
  soft: { stiffness: 140, damping: 20, mass: 1 },
} as const satisfies Record<string, SpringConfig>;

export type SpringPresetName = keyof typeof motionSprings;

export const flipCardDefaults = {
  perspective: 1000,
  spring: "smooth" as SpringPresetName,
  radiusClassName: "rounded-md",
  shadow: "elevated" as const,
  elevateOnFlip: false,
} as const;

export const magneticCardDefaults = {
  maxTilt: 8,
  pull: 6,
  scale: 1.02,
  perspective: 1000,
  activationMargin: 24,
  maxShadowOffset: 12,
  sheen: false,
  sheenOpacity: 0.12,
  spring: "soft" as SpringPresetName,
  radiusClassName: "rounded-md",
  shadow: "dynamic" as const,
  restShadow: "none" as const,
} as const;

export const tabsMotionDefaults = {
  spring: "snappy" as SpringPresetName,
  labelColorDurationMs: motionDurations.fast,
} as const;

export const toastMotionDefaults = {
  maxVisible: 2,
  contrastSettleMs: 400,
} as const;

export const tabPanelMotionDefaults = {
  slideX: 32,
  durationMs: motionDurations.base,
  reducedDurationMs: motionDurations.fast,
  easing: motionEasings.standard,
} as const;

export const tooltipMotionDefaults = {
  openDelayMs: 80,
  skipWindowMs: 400,
  openDurationMs: motionDurations.fast,
  openEase: [0, 0, 0.2, 1] as const,
  openScale: 0.98,
  openDistancePx: 0,
  openBlurPx: 0,
  travelDurationMs: 160,
  travelEase: [0.22, 1, 0.36, 1] as const,
  closeDurationMs: 0,
  reducedFadeDurationMs: 80,
  offsetPx: 8,
  viewportPaddingPx: 8,
  maxWidthPx: 240,
} as const;

export interface MotionTokenSpec {
  category: "Duration" | "Easing" | "Spring";
  name: string;
  cssVar?: `--${string}`;
  value: string;
  role: string;
  status: TokenStatus;
}

export const motionTokenSpecs: MotionTokenSpec[] = [
  {
    category: "Duration",
    name: "fast",
    cssVar: "--motion-duration-fast",
    value: "150ms (0.15s)",
    role: "Tab label color transitions and reduced-motion crossfade",
    status: "derived",
  },
  {
    category: "Duration",
    name: "base",
    cssVar: "--motion-duration-base",
    value: "250ms (0.25s)",
    role: "Baseline interactive UI state transition timing",
    status: "derived",
  },
  {
    category: "Duration",
    name: "slow",
    cssVar: "--motion-duration-slow",
    value: "450ms (0.45s)",
    role: "Emphasized 3D transitions and large spatial changes",
    status: "derived",
  },
  {
    category: "Easing",
    name: "standard",
    cssVar: "--motion-ease-standard",
    value: "cubic-bezier(0.2, 0, 0, 1)",
    role: "Standard crisp deceleration curve",
    status: "derived",
  },
  {
    category: "Easing",
    name: "soft",
    cssVar: "--motion-ease-soft",
    value: "cubic-bezier(0.16, 1, 0.3, 1)",
    role: "Softer exponential settle curve",
    status: "derived",
  },
  {
    category: "Spring",
    name: "snappy",
    value: "stiffness 500 / damping 38",
    role: "Selected-tab fill slide, tab width layout, and icon expand/collapse",
    status: "derived",
  },
  {
    category: "Spring",
    name: "smooth",
    value: "stiffness 260 / damping 28",
    role: "3D FlipCard front/back rotation",
    status: "derived",
  },
  {
    category: "Spring",
    name: "soft",
    value: "stiffness 140 / damping 20",
    role: "MagneticCard pointer tilt, pull, scale, and shadow tracking",
    status: "derived",
  },
];

export interface MotionPropSpec {
  component: "FlipCard" | "MagneticCard" | "Tabs" | "TabsPanels" | "Toast" | "Tooltip";
  prop: string;
  defaultValue: string;
  notes: string;
}

export const motionPropSpecs: MotionPropSpec[] = [
  {
    component: "FlipCard",
    prop: "perspective",
    defaultValue: `${flipCardDefaults.perspective}px`,
    notes: "CSS 3D perspective on the outer wrapper",
  },
  {
    component: "FlipCard",
    prop: "spring",
    defaultValue: `"${flipCardDefaults.spring}"`,
    notes: "Reads motionSprings.smooth (stiffness 260 / damping 28)",
  },
  {
    component: "FlipCard",
    prop: "radiusClassName",
    defaultValue: `"${flipCardDefaults.radiusClassName}"`,
    notes: "Per-face corner radius clip class (no overflow-hidden on rotator)",
  },
  {
    component: "FlipCard",
    prop: "shadow",
    defaultValue: `"${flipCardDefaults.shadow}"`,
    notes: "Non-rotating ambient shadow layer at rest ('elevated' | 'none')",
  },
  {
    component: "FlipCard",
    prop: "elevateOnFlip",
    defaultValue: String(flipCardDefaults.elevateOnFlip),
    notes: "Fades ambient shadow in only while flipping when rest shadow is 'none'",
  },
  {
    component: "MagneticCard",
    prop: "maxTilt",
    defaultValue: `${magneticCardDefaults.maxTilt}°`,
    notes: "Maximum X/Y rotation angle; nearest edge tilts away from viewer",
  },
  {
    component: "MagneticCard",
    prop: "pull",
    defaultValue: `${magneticCardDefaults.pull}px`,
    notes: "Maximum XY translation toward the pointer",
  },
  {
    component: "MagneticCard",
    prop: "scale",
    defaultValue: String(magneticCardDefaults.scale),
    notes: "Active hover scale factor; returns to 1 (transform: none) at rest",
  },
  {
    component: "MagneticCard",
    prop: "perspective",
    defaultValue: `${magneticCardDefaults.perspective}px`,
    notes: "3D perspective applied to the magnetic tilt transform",
  },
  {
    component: "MagneticCard",
    prop: "activationMargin",
    defaultValue: `${magneticCardDefaults.activationMargin}px`,
    notes: "Pointer proximity margin around the untransformed card bounds",
  },
  {
    component: "MagneticCard",
    prop: "maxShadowOffset",
    defaultValue: `${magneticCardDefaults.maxShadowOffset}px`,
    notes: "Maximum opposite-to-tilt shadow displacement so the filled shadow stays tucked under the card",
  },
  {
    component: "MagneticCard",
    prop: "sheen",
    defaultValue: String(magneticCardDefaults.sheen),
    notes: "Enables a pointer-tracking radial white highlight clipped to the card",
  },
  {
    component: "MagneticCard",
    prop: "sheenOpacity",
    defaultValue: String(magneticCardDefaults.sheenOpacity),
    notes: "Peak opacity of the radial sheen highlight",
  },
  {
    component: "MagneticCard",
    prop: "spring",
    defaultValue: `"${magneticCardDefaults.spring}"`,
    notes: "Reads motionSprings.soft (stiffness 140 / damping 20)",
  },
  {
    component: "MagneticCard",
    prop: "restShadow",
    defaultValue: `"${magneticCardDefaults.restShadow}"`,
    notes: "Dynamic shadow opacity at rest ('none' matches Paper card; 'elevated' keeps shadow)",
  },
  {
    component: "Tabs",
    prop: "spring",
    defaultValue: `"${tabsMotionDefaults.spring}"`,
    notes: "Reads motionSprings.snappy (stiffness 500 / damping 38) for fill & width layout",
  },
  {
    component: "Tabs",
    prop: "labelColorDuration",
    defaultValue: `${tabsMotionDefaults.labelColorDurationMs}ms`,
    notes: "Reads motionDurations.fast for label color transition",
  },
  {
    component: "TabsPanels",
    prop: "slideX",
    defaultValue: `${tabPanelMotionDefaults.slideX}px`,
    notes: "Horizontal enter/exit slide distance derived from tab index delta (--tabs-panel-slide-x)",
  },
  {
    component: "TabsPanels",
    prop: "duration / easing",
    defaultValue: `${tabPanelMotionDefaults.durationMs}ms / standard`,
    notes: "Reads motionDurations.base + motionEasings.standard; crossfade only (fast) under reduced motion",
  },
  {
    component: "Toast",
    prop: "position / visibleToasts / offset / width",
    defaultValue: `top-center / ${toastMotionDefaults.maxVisible} / 16px / 424px`,
    notes: "Sonner richColors light theme (danger-themed error + Warning fill icon); Sonner font/duration/motion exception applies",
  },
  {
    component: "Toast",
    prop: "contrastSettleMs",
    defaultValue: `${toastMotionDefaults.contrastSettleMs}ms`,
    notes: "Stable period before a typed hex or keyboard picker change counts as a completed pick (--contrast-toast-settle)",
  },
  {
    component: "Tooltip",
    prop: "openDelay / skipWindow",
    defaultValue: `${tooltipMotionDefaults.openDelayMs}ms / ${tooltipMotionDefaults.skipWindowMs}ms`,
    notes: "First tooltip waits 80ms; moving within 400ms skips delay (not scaled by ?motion=slow)",
  },
  {
    component: "Tooltip",
    prop: "openDuration / travelDuration / closeDuration",
    defaultValue: `${tooltipMotionDefaults.openDurationMs}ms / ${tooltipMotionDefaults.travelDurationMs}ms / ${tooltipMotionDefaults.closeDurationMs}ms`,
    notes: "Fade + 0.98 scale open, cubic-bezier(0.22, 1, 0.36, 1) travel between triggers, instant 0ms close; durations scale with ?motion=slow",
  },
];

export function getMotionTimeScale(): number {
  if (process.env.NODE_ENV !== "development" || typeof window === "undefined") {
    return 1;
  }
  const params = new URLSearchParams(window.location.search);
  return params.get("motion") === "slow" ? DEV_SLOW_MOTION_SCALE : 1;
}

function subscribeTimeScale(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("popstate", callback);
  };
}

export function useMotionTimeScale(): number {
  return useSyncExternalStore(
    subscribeTimeScale,
    getMotionTimeScale,
    () => 1
  );
}

export function scaleDuration(seconds: number, timeScale: number): number {
  return seconds * timeScale;
}

export function scaleSpring(
  spring: SpringConfig,
  timeScale: number
): SpringConfig {
  if (timeScale <= 1) {
    return spring;
  }
  return {
    stiffness: spring.stiffness / (timeScale * timeScale),
    damping: spring.damping / timeScale,
    mass: spring.mass,
  };
}

export function resolveSpring(
  spring: SpringPresetName | SpringConfig,
  timeScale: number
): SpringConfig {
  const base = typeof spring === "string" ? motionSprings[spring] : spring;
  return scaleSpring(base, timeScale);
}

function subscribeMediaQuery(
  query: string,
  callback: () => void
): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia(query);
  mql.addEventListener("change", callback);
  return () => {
    mql.removeEventListener("change", callback);
  };
}

function getMediaQuerySnapshot(query: string): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(query).matches;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery("(prefers-reduced-motion: reduce)", cb),
    () => getMediaQuerySnapshot("(prefers-reduced-motion: reduce)"),
    () => false
  );
}

export function useIsNoHover(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery("(hover: none)", cb),
    () => getMediaQuerySnapshot("(hover: none)"),
    () => false
  );
}
