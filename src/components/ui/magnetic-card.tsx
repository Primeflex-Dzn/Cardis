"use client";

import * as React from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "cn";
import {
  magneticCardDefaults,
  resolveSpring,
  useIsNoHover,
  useMotionTimeScale,
  usePrefersReducedMotion,
  type SpringConfig,
  type SpringPresetName,
} from "@/design-system/motion";

export interface MagneticCardProps {
  children: React.ReactNode;
  maxTilt?: number;
  pull?: number;
  scale?: number;
  perspective?: number;
  activationMargin?: number;
  maxShadowOffset?: number;
  sheen?: boolean;
  sheenOpacity?: number;
  spring?: SpringPresetName | SpringConfig;
  radiusClassName?: string;
  shadow?: "dynamic" | "none";
  restShadow?: "none" | "elevated";
  className?: string;
  "data-testid"?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function MagneticCard({
  children,
  maxTilt = magneticCardDefaults.maxTilt,
  pull = magneticCardDefaults.pull,
  scale = magneticCardDefaults.scale,
  perspective = magneticCardDefaults.perspective,
  activationMargin = magneticCardDefaults.activationMargin,
  maxShadowOffset = magneticCardDefaults.maxShadowOffset,
  sheen = magneticCardDefaults.sheen,
  sheenOpacity = magneticCardDefaults.sheenOpacity,
  spring = magneticCardDefaults.spring,
  radiusClassName = magneticCardDefaults.radiusClassName,
  shadow = magneticCardDefaults.shadow,
  restShadow = magneticCardDefaults.restShadow,
  className,
  "data-testid": dataTestId,
}: MagneticCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isNoHover = useIsNoHover();
  const timeScale = useMotionTimeScale();
  const disabled = prefersReducedMotion || isNoHover;

  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const isActiveRef = React.useRef(false);

  const scaledSpring = resolveSpring(spring, timeScale);
  const restShadowOpacity = restShadow === "elevated" ? 1 : 0;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const rawShadowX = useMotionValue(0);
  const rawShadowY = useMotionValue(0);
  const rawShadowOpacity = useMotionValue(restShadowOpacity);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);
  const rawSheenOpacity = useMotionValue(0);

  const springX = useSpring(rawX, scaledSpring);
  const springY = useSpring(rawY, scaledSpring);
  const springRotateX = useSpring(rawRotateX, scaledSpring);
  const springRotateY = useSpring(rawRotateY, scaledSpring);
  const springScale = useSpring(rawScale, scaledSpring);
  const springShadowX = useSpring(rawShadowX, scaledSpring);
  const springShadowY = useSpring(rawShadowY, scaledSpring);
  const springShadowOpacity = useSpring(rawShadowOpacity, scaledSpring);
  const springSheenX = useSpring(rawSheenX, scaledSpring);
  const springSheenY = useSpring(rawSheenY, scaledSpring);
  const springSheenOpacity = useSpring(rawSheenOpacity, scaledSpring);

  const cardTransform = useTransform(
    [springX, springY, springRotateX, springRotateY, springScale],
    (values: number[]) => {
      const [tx, ty, rx, ry, sc] = values;
      const atRest =
        Math.abs(tx) < 0.01 &&
        Math.abs(ty) < 0.01 &&
        Math.abs(rx) < 0.01 &&
        Math.abs(ry) < 0.01 &&
        Math.abs(sc - 1) < 0.0005;
      if (atRest) {
        return "none";
      }
      return `perspective(${perspective}px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    }
  );

  const shadowTransform = useTransform(
    [springShadowX, springShadowY],
    (values: number[]) => {
      const [sx, sy] = values;
      if (Math.abs(sx) < 0.01 && Math.abs(sy) < 0.01) {
        return "none";
      }
      return `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0)`;
    }
  );

  const sheenBackground = useMotionTemplate`radial-gradient(circle at ${springSheenX}% ${springSheenY}%, rgb(255 255 255 / ${sheenOpacity}), transparent 65%)`;

  React.useEffect(() => {
    const resetTargets = () => {
      isActiveRef.current = false;
      rawX.set(0);
      rawY.set(0);
      rawRotateX.set(0);
      rawRotateY.set(0);
      rawScale.set(1);
      rawShadowX.set(0);
      rawShadowY.set(0);
      rawShadowOpacity.set(restShadowOpacity);
      rawSheenOpacity.set(0);
    };

    if (disabled) {
      isActiveRef.current = false;
      rawX.jump(0);
      rawY.jump(0);
      rawRotateX.jump(0);
      rawRotateY.jump(0);
      rawScale.jump(1);
      rawShadowX.jump(0);
      rawShadowY.jump(0);
      rawShadowOpacity.jump(restShadowOpacity);
      rawSheenOpacity.jump(0);
      springX.jump(0);
      springY.jump(0);
      springRotateX.jump(0);
      springRotateY.jump(0);
      springScale.jump(1);
      springShadowX.jump(0);
      springShadowY.jump(0);
      springShadowOpacity.jump(restShadowOpacity);
      springSheenOpacity.jump(0);
      if (innerRef.current) {
        innerRef.current.style.willChange = "auto";
        innerRef.current.dataset.magneticActive = "false";
      }
      return;
    }

    rawShadowOpacity.set(restShadowOpacity);

    const handlePointerMove = (event: PointerEvent) => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      const rect = wrapper.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const withinMargin =
        event.clientX >= rect.left - activationMargin &&
        event.clientX <= rect.right + activationMargin &&
        event.clientY >= rect.top - activationMargin &&
        event.clientY <= rect.bottom + activationMargin;

      if (!withinMargin) {
        if (isActiveRef.current) {
          resetTargets();
        }
        return;
      }

      isActiveRef.current = true;
      if (innerRef.current) {
        innerRef.current.style.willChange = "transform";
        innerRef.current.dataset.magneticActive = "true";
      }

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const nx = clamp((event.clientX - centerX) / (rect.width / 2), -1, 1);
      const ny = clamp((event.clientY - centerY) / (rect.height / 2), -1, 1);

      // Nearest edge tilts away from viewer: +rotateY pushes right edge back, +rotateX pushes top edge back
      rawRotateY.set(nx * maxTilt);
      rawRotateX.set(-ny * maxTilt);
      rawX.set(nx * pull);
      rawY.set(ny * pull);
      rawScale.set(scale);

      // Shadow follows pull and shifts opposite to the tilt, capped so it stays tucked under the card
      const tiltOppositeX = clamp(
        -nx * (maxTilt * 1.5),
        -maxShadowOffset,
        maxShadowOffset
      );
      const tiltOppositeY = clamp(
        -ny * (maxTilt * 1.5),
        -maxShadowOffset,
        maxShadowOffset
      );
      rawShadowX.set(nx * pull + tiltOppositeX);
      rawShadowY.set(ny * pull + tiltOppositeY);
      rawShadowOpacity.set(1);

      if (sheen) {
        const px = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
        const py = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
        rawSheenX.set(px);
        rawSheenY.set(py);
        rawSheenOpacity.set(1);
      } else {
        rawSheenOpacity.set(0);
      }
    };

    const handleLeave = () => {
      if (isActiveRef.current) {
        resetTargets();
      }
    };

    const unsubscribeSettle = cardTransform.on("change", (latest) => {
      if (latest === "none" && !isActiveRef.current && innerRef.current) {
        innerRef.current.style.willChange = "auto";
        innerRef.current.dataset.magneticActive = "false";
      }
    });

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    window.addEventListener("blur", handleLeave);

    return () => {
      unsubscribeSettle();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
    };
  }, [
    disabled,
    activationMargin,
    maxTilt,
    maxShadowOffset,
    pull,
    scale,
    sheen,
    restShadowOpacity,
    cardTransform,
    rawX,
    rawY,
    rawRotateX,
    rawRotateY,
    rawScale,
    rawShadowX,
    rawShadowY,
    rawShadowOpacity,
    rawSheenX,
    rawSheenY,
    rawSheenOpacity,
    springX,
    springY,
    springRotateX,
    springRotateY,
    springScale,
    springShadowX,
    springShadowY,
    springShadowOpacity,
    springSheenOpacity,
  ]);

  return (
    <div
      ref={wrapperRef}
      data-slot="magnetic-card"
      data-magnetic-disabled={disabled ? "true" : "false"}
      data-testid={dataTestId}
      className={cn("relative w-full", className)}
    >
      {shadow === "dynamic" ? (
        <motion.div
          data-slot="magnetic-card-shadow"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            transform: disabled ? "none" : shadowTransform,
            opacity: disabled ? restShadowOpacity : springShadowOpacity,
          }}
        >
          <div
            data-slot="magnetic-card-shadow-ambient"
            className={cn(
              "pointer-events-none absolute inset-3 translate-y-4",
              radiusClassName
            )}
            style={{
              backgroundColor: "var(--shadow-card-ambient-color)",
              filter: "blur(var(--shadow-card-ambient-blur))",
            }}
          />
          <div
            data-slot="magnetic-card-shadow-contact"
            className={cn(
              "pointer-events-none absolute inset-1.5 translate-y-1.5",
              radiusClassName
            )}
            style={{
              backgroundColor: "var(--shadow-card-contact-color)",
              filter: "blur(var(--shadow-card-contact-blur))",
            }}
          />
        </motion.div>
      ) : null}

      <motion.div
        ref={innerRef}
        data-slot="magnetic-card-inner"
        data-magnetic-active="false"
        className="relative w-full"
        style={{
          transformStyle: "preserve-3d",
          transform: disabled ? "none" : cardTransform,
        }}
      >
        {children}

        {sheen && !disabled ? (
          <motion.div
            data-slot="magnetic-card-sheen"
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 z-10 overflow-hidden",
              radiusClassName
            )}
            style={{
              background: sheenBackground,
              opacity: springSheenOpacity,
            }}
          />
        ) : null}
      </motion.div>
    </div>
  );
}
