"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { cn } from "cn";
import {
  flipCardDefaults,
  motionDurationsSec,
  motionEasings,
  resolveSpring,
  scaleDuration,
  useMotionTimeScale,
  usePrefersReducedMotion,
  type SpringConfig,
  type SpringPresetName,
} from "@/design-system/motion";

export type FlipCardSide = "front" | "back";

export interface FlipCardProps {
  side: FlipCardSide;
  front: React.ReactNode;
  back: React.ReactNode;
  perspective?: number;
  spring?: SpringPresetName | SpringConfig;
  radiusClassName?: string;
  shadow?: "elevated" | "none";
  elevateOnFlip?: boolean;
  className?: string;
  "data-testid"?: string;
}

export function FlipCard({
  side,
  front,
  back,
  perspective = flipCardDefaults.perspective,
  spring = flipCardDefaults.spring,
  radiusClassName = flipCardDefaults.radiusClassName,
  shadow = flipCardDefaults.shadow,
  elevateOnFlip = flipCardDefaults.elevateOnFlip,
  className,
  "data-testid": dataTestId,
}: FlipCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const timeScale = useMotionTimeScale();

  const initialAngle = side === "back" ? 180 : 0;
  const rotateY = useMotionValue(initialAngle);
  const flipShadowOpacity = useMotionValue(shadow === "elevated" ? 1 : 0);
  const prevSideRef = React.useRef<FlipCardSide>(side);
  const flipSeqRef = React.useRef(0);
  const innerRef = React.useRef<HTMLDivElement | null>(null);

  const rotatorTransform = useTransform(rotateY, (angle) =>
    Math.abs(angle) < 0.01 ? "none" : `rotateY(${angle.toFixed(2)}deg)`
  );

  React.useEffect(() => {
    flipShadowOpacity.set(shadow === "elevated" ? 1 : 0);
  }, [shadow, flipShadowOpacity]);

  React.useEffect(() => {
    if (prevSideRef.current === side) {
      return;
    }
    prevSideRef.current = side;

    const targetAngle = side === "back" ? 180 : 0;

    if (prefersReducedMotion) {
      rotateY.jump(targetAngle);
      flipShadowOpacity.jump(shadow === "elevated" ? 1 : 0);
      if (innerRef.current) {
        innerRef.current.style.willChange = "auto";
      }
      return;
    }

    flipSeqRef.current += 1;
    const seq = flipSeqRef.current;

    if (innerRef.current) {
      innerRef.current.style.willChange = "transform";
    }

    const fastDur = scaleDuration(motionDurationsSec.fast, timeScale);
    if (shadow === "none" && elevateOnFlip) {
      animate(flipShadowOpacity, 1, {
        duration: fastDur,
        ease: motionEasings.standard,
      });
    }

    const scaledSpring = resolveSpring(spring, timeScale);
    const controls = animate(rotateY, targetAngle, {
      type: "spring",
      stiffness: scaledSpring.stiffness,
      damping: scaledSpring.damping,
      mass: scaledSpring.mass,
      restDelta: 0.05,
      restSpeed: 0.05,
      onComplete: () => {
        if (flipSeqRef.current === seq) {
          rotateY.jump(targetAngle);
          if (innerRef.current) {
            innerRef.current.style.willChange = "auto";
          }
          if (shadow === "none" && elevateOnFlip) {
            animate(flipShadowOpacity, 0, {
              duration: fastDur,
              ease: motionEasings.standard,
            });
          }
        }
      },
    });

    return () => {
      controls.stop();
    };
  }, [
    side,
    prefersReducedMotion,
    spring,
    timeScale,
    rotateY,
    shadow,
    elevateOnFlip,
    flipShadowOpacity,
  ]);

  if (prefersReducedMotion) {
    const crossfadeDuration = scaleDuration(motionDurationsSec.fast, timeScale);
    const frontActive = side === "front";
    const backActive = side === "back";

    return (
      <div
        data-slot="flip-card"
        data-side={side}
        data-reduced-motion="true"
        data-testid={dataTestId}
        className={cn("relative w-full", className)}
      >
        <div
          data-slot="flip-card-shadow"
          aria-hidden="true"
          className={cn("pointer-events-none absolute inset-0", radiusClassName)}
          style={{
            boxShadow: "var(--shadow-card)",
            opacity: shadow === "elevated" ? 1 : 0,
          }}
        />
        <motion.div
          data-slot="flip-card-face"
          data-face="front"
          aria-hidden={!frontActive}
          inert={!frontActive ? true : undefined}
          initial={false}
          animate={{ opacity: frontActive ? 1 : 0 }}
          transition={{
            duration: crossfadeDuration,
            ease: motionEasings.standard,
          }}
          className={cn(
            "relative w-full overflow-hidden",
            radiusClassName,
            !frontActive && "pointer-events-none"
          )}
        >
          {front}
        </motion.div>
        <motion.div
          data-slot="flip-card-face"
          data-face="back"
          aria-hidden={!backActive}
          inert={!backActive ? true : undefined}
          initial={false}
          animate={{ opacity: backActive ? 1 : 0 }}
          transition={{
            duration: crossfadeDuration,
            ease: motionEasings.standard,
          }}
          className={cn(
            "absolute inset-0 overflow-hidden",
            radiusClassName,
            !backActive && "pointer-events-none"
          )}
        >
          {back}
        </motion.div>
      </div>
    );
  }

  const frontActive = side === "front";
  const backActive = side === "back";

  return (
    <div
      data-slot="flip-card"
      data-side={side}
      data-reduced-motion="false"
      data-testid={dataTestId}
      className={cn("relative w-full", className)}
      style={{ perspective: `${perspective}px` }}
    >
      <motion.div
        data-slot="flip-card-shadow"
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0", radiusClassName)}
        style={{
          boxShadow: "var(--shadow-card)",
          opacity: flipShadowOpacity,
        }}
      />
      <motion.div
        ref={innerRef}
        data-slot="flip-card-inner"
        className="relative w-full"
        style={{
          transformStyle: "preserve-3d",
          transform: rotatorTransform,
        }}
      >
        <div
          data-slot="flip-card-face"
          data-face="front"
          aria-hidden={!frontActive}
          inert={!frontActive ? true : undefined}
          className={cn(
            "relative w-full overflow-hidden",
            radiusClassName,
            !frontActive && "pointer-events-none"
          )}
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(0deg)",
          }}
        >
          {front}
        </div>
        <div
          data-slot="flip-card-face"
          data-face="back"
          aria-hidden={!backActive}
          inert={!backActive ? true : undefined}
          className={cn(
            "absolute inset-0 overflow-hidden",
            radiusClassName,
            !backActive && "pointer-events-none"
          )}
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}
