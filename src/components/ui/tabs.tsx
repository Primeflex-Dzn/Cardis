"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, LayoutGroup, motion, useIsPresent } from "motion/react";
import { cn } from "cn";
import {
  motionDurationsSec,
  resolveSpring,
  scaleDuration,
  tabPanelMotionDefaults,
  tabsMotionDefaults,
  useMotionTimeScale,
  usePrefersReducedMotion,
} from "@/design-system/motion";

type TabValue = TabsPrimitive.Root.Props["value"];
type TabsVariant = VariantProps<typeof tabsListVariants>["variant"];

interface TabsContextValue {
  activeValue: TabValue;
  scopeId: string;
}

const TabsContext = React.createContext<TabsContextValue>({
  activeValue: undefined,
  scopeId: "tabs",
});

const TabsListContext = React.createContext<{
  variant: TabsVariant;
  iconOnActiveOnly: boolean;
}>({
  variant: "pills",
  iconOnActiveOnly: false,
});

const TabsPanelsContext = React.createContext(false);
const TabPanelPresenceContext = React.createContext(true);

export function useTabPanelPresent(): boolean {
  return React.useContext(TabPanelPresenceContext);
}

function Tabs({
  className,
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  ...props
}: TabsPrimitive.Root.Props) {
  const scopeId = React.useId();
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<TabValue>(defaultValue);
  const activeValue = value !== undefined ? value : uncontrolledValue;

  const handleValueChange: NonNullable<
    TabsPrimitive.Root.Props["onValueChange"]
  > = (nextValue, eventDetails) => {
    if (value === undefined) {
      setUncontrolledValue(nextValue);
    }
    onValueChange?.(nextValue, eventDetails);
  };

  return (
    <TabsContext.Provider value={{ activeValue, scopeId }}>
      <LayoutGroup id={scopeId}>
        <TabsPrimitive.Root
          data-slot="tabs"
          data-orientation={orientation}
          value={value}
          defaultValue={defaultValue}
          onValueChange={handleValueChange}
          className={cn(
            "group/tabs flex gap-4 data-horizontal:flex-col",
            className
          )}
          {...props}
        />
      </LayoutGroup>
    </TabsContext.Provider>
  );
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center select-none",
  {
    variants: {
      variant: {
        pills: "gap-1 bg-transparent p-0",
        segmented: "h-9 rounded-md bg-surface-muted p-0.5",
      },
    },
    defaultVariants: {
      variant: "pills",
    },
  }
);

function TabsList({
  className,
  variant = "pills",
  iconOnActiveOnly = false,
  ...props
}: TabsPrimitive.List.Props &
  VariantProps<typeof tabsListVariants> & {
    iconOnActiveOnly?: boolean;
  }) {
  return (
    <TabsListContext.Provider
      value={{
        variant,
        iconOnActiveOnly: Boolean(iconOnActiveOnly && variant === "pills"),
      }}
    >
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        data-icon-on-active-only={
          iconOnActiveOnly && variant === "pills" ? "true" : undefined
        }
        className={cn(tabsListVariants({ variant }), className)}
        {...props}
      />
    </TabsListContext.Provider>
  );
}

export interface TabsTriggerProps extends TabsPrimitive.Tab.Props {
  icon?: React.ReactNode;
  label?: string;
}

function TabsTrigger({
  className,
  icon,
  label,
  children,
  ...props
}: TabsTriggerProps) {
  const { activeValue, scopeId } = React.useContext(TabsContext);
  const listContext = React.useContext(TabsListContext);
  const prefersReducedMotion = usePrefersReducedMotion();
  const timeScale = useMotionTimeScale();

  const isSelected = activeValue === props.value;
  const indicatorId = `${scopeId}-indicator`;

  const scaledSpring = resolveSpring(tabsMotionDefaults.spring, timeScale);
  const indicatorTransition = prefersReducedMotion
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: scaledSpring.stiffness,
        damping: scaledSpring.damping,
        mass: scaledSpring.mass,
      };

  const colorTransitionStyle: React.CSSProperties = {
    transitionDuration: prefersReducedMotion
      ? "0ms"
      : `${tabsMotionDefaults.labelColorDurationMs * timeScale}ms`,
    transitionTimingFunction: "var(--motion-ease-standard)",
  };

  if (listContext.iconOnActiveOnly && label !== undefined) {
    return (
      <TabsPrimitive.Tab
        data-slot="tabs-trigger"
        data-icon-visible={isSelected ? "true" : "false"}
        style={colorTransitionStyle}
        render={
          <motion.button
            layout={prefersReducedMotion ? false : true}
            transition={indicatorTransition}
          />
        }
        className={cn(
          "relative inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-pill px-4 py-1.5 text-[13px] leading-5 font-medium tracking-[-0.2px] whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          isSelected ? "text-text" : "text-text-muted hover:text-text",
          className
        )}
        {...props}
      >
        {isSelected ? (
          <motion.span
            data-slot="tabs-indicator"
            aria-hidden="true"
            layoutId={prefersReducedMotion ? undefined : indicatorId}
            initial={false}
            transition={indicatorTransition}
            style={{ borderRadius: 9999 }}
            className="pointer-events-none absolute inset-0 rounded-pill bg-surface-muted"
          />
        ) : null}
        <span className="relative z-10 inline-flex items-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {isSelected && icon ? (
              <motion.span
                key="tab-icon"
                data-slot="tabs-icon"
                aria-hidden="true"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, scale: 0.6 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, scale: 0.6 }
                }
                transition={indicatorTransition}
                className="inline-flex shrink-0 items-center pr-1"
              >
                {icon}
              </motion.span>
            ) : null}
          </AnimatePresence>
          <motion.span
            layout={prefersReducedMotion ? false : "position"}
            transition={indicatorTransition}
          >
            {label}
          </motion.span>
        </span>
      </TabsPrimitive.Tab>
    );
  }

  const isSegmented = listContext.variant === "segmented";

  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      style={colorTransitionStyle}
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=pills]/tabs-list:h-8 group-data-[variant=pills]/tabs-list:rounded-pill group-data-[variant=pills]/tabs-list:px-4 group-data-[variant=pills]/tabs-list:py-1.5 group-data-[variant=pills]/tabs-list:text-[13px] group-data-[variant=pills]/tabs-list:leading-5 group-data-[variant=pills]/tabs-list:tracking-[-0.2px] group-data-[variant=pills]/tabs-list:text-text-muted group-data-[variant=pills]/tabs-list:hover:text-text group-data-[variant=pills]/tabs-list:data-active:text-text",
        "group-data-[variant=segmented]/tabs-list:h-8 group-data-[variant=segmented]/tabs-list:rounded-sm group-data-[variant=segmented]/tabs-list:px-3.5 group-data-[variant=segmented]/tabs-list:py-1.5 group-data-[variant=segmented]/tabs-list:text-[13px] group-data-[variant=segmented]/tabs-list:leading-5 group-data-[variant=segmented]/tabs-list:tracking-[-0.2px] group-data-[variant=segmented]/tabs-list:text-text-muted group-data-[variant=segmented]/tabs-list:hover:text-text group-data-[variant=segmented]/tabs-list:data-active:text-text",
        className
      )}
      {...props}
    >
      {isSelected ? (
        <motion.span
          data-slot="tabs-indicator"
          aria-hidden="true"
          layoutId={prefersReducedMotion ? undefined : indicatorId}
          initial={false}
          transition={indicatorTransition}
          style={{ borderRadius: isSegmented ? 6 : 9999 }}
          className={cn(
            "pointer-events-none absolute inset-0",
            isSegmented
              ? "rounded-sm bg-surface shadow-segment ring-1 ring-border-subtle ring-inset"
              : "rounded-pill bg-surface-muted"
          )}
        />
      ) : null}
      <span
        className={cn(
          "relative z-10 inline-flex items-center",
          isSegmented ? "gap-1.5" : "gap-1"
        )}
      >
        {icon}
        {label ?? children}
      </span>
    </TabsPrimitive.Tab>
  );
}

function TabsContent({
  className,
  keepMounted,
  hidden,
  ...props
}: TabsPrimitive.Panel.Props) {
  const isInsideTabsPanels = React.useContext(TabsPanelsContext);

  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      keepMounted={isInsideTabsPanels ? true : keepMounted}
      hidden={isInsideTabsPanels ? false : hidden}
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

const tabPanelVariants = {
  enter: ({
    direction,
    slideX,
    prefersReducedMotion,
  }: {
    direction: number;
    slideX: number;
    prefersReducedMotion: boolean;
  }) =>
    prefersReducedMotion || direction === 0
      ? { opacity: 0, x: 0 }
      : { opacity: 0, x: direction * slideX },
  center: { opacity: 1, x: 0 },
  exit: ({
    direction,
    slideX,
    prefersReducedMotion,
  }: {
    direction: number;
    slideX: number;
    prefersReducedMotion: boolean;
  }) =>
    prefersReducedMotion || direction === 0
      ? { opacity: 0, x: 0 }
      : { opacity: 0, x: -direction * slideX },
};

interface AnimatedTabPanelProps {
  direction: number;
  slideX: number;
  durationSec: number;
  prefersReducedMotion: boolean;
  children: React.ReactNode;
}

function AnimatedTabPanel({
  direction,
  slideX,
  durationSec,
  prefersReducedMotion,
  children,
}: AnimatedTabPanelProps) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      data-slot="tabs-panel-motion"
      data-present={isPresent ? "true" : "false"}
      aria-hidden={!isPresent ? true : undefined}
      inert={!isPresent ? true : undefined}
      custom={{ direction, slideX, prefersReducedMotion }}
      variants={tabPanelVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{
        duration: durationSec,
        ease: tabPanelMotionDefaults.easing,
      }}
      className={cn(
        "w-full",
        !isPresent && "pointer-events-none absolute inset-x-0 top-0"
      )}
    >
      <TabPanelPresenceContext.Provider value={isPresent}>
        {children}
      </TabPanelPresenceContext.Provider>
    </motion.div>
  );
}

export interface TabsPanelsProps {
  className?: string;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

function TabsPanels({
  className,
  scrollContainerRef,
  children,
}: TabsPanelsProps) {
  const { activeValue } = React.useContext(TabsContext);
  const prefersReducedMotion = usePrefersReducedMotion();
  const timeScale = useMotionTimeScale();

  const panelElements = React.useMemo(
    () =>
      React.Children.toArray(children).filter((child): child is React.ReactElement<{ value?: TabValue }> =>
        React.isValidElement(child)
      ),
    [children]
  );

  const orderedValues = panelElements.map((child) => child.props.value);
  const activePanel =
    panelElements.find((child) => child.props.value === activeValue) ?? null;

  const [transitionState, setTransitionState] = React.useState<{
    value: TabValue;
    direction: number;
    isTransitioning: boolean;
  }>({
    value: activeValue,
    direction: 0,
    isTransitioning: false,
  });

  if (activeValue !== transitionState.value) {
    const prevIndex = orderedValues.indexOf(transitionState.value);
    const nextIndex = orderedValues.indexOf(activeValue);
    const nextDirection =
      prevIndex !== -1 && nextIndex !== -1 && prevIndex !== nextIndex
        ? nextIndex > prevIndex
          ? 1
          : -1
        : 0;
    setTransitionState({
      value: activeValue,
      direction: nextDirection,
      isTransitioning: nextDirection !== 0,
    });
  }

  React.useLayoutEffect(() => {
    const scroller = scrollContainerRef?.current;
    if (scroller) {
      scroller.scrollTo(0, 0);
    }
  }, [activeValue, scrollContainerRef]);

  const baseSeconds = prefersReducedMotion
    ? tabPanelMotionDefaults.reducedDurationMs / 1000
    : motionDurationsSec.base;
  const durationSec = scaleDuration(baseSeconds, timeScale);

  const customPayload = {
    direction: transitionState.direction,
    slideX: tabPanelMotionDefaults.slideX,
    prefersReducedMotion,
  };

  return (
    <TabsPanelsContext.Provider value={true}>
      <div
        data-slot="tabs-panels"
        data-direction={transitionState.direction}
        data-transitioning={
          transitionState.isTransitioning ? "true" : undefined
        }
        className={cn(
          "relative w-full",
          transitionState.isTransitioning
            ? "overflow-x-clip"
            : "overflow-visible",
          className
        )}
      >
        <div className="relative w-full">
          <AnimatePresence
            initial={false}
            custom={customPayload}
            onExitComplete={() => {
              setTransitionState((prev) =>
                prev.isTransitioning ? { ...prev, isTransitioning: false } : prev
              );
            }}
          >
            {activePanel ? (
              <AnimatedTabPanel
                key={String(activeValue ?? "__active__")}
                direction={transitionState.direction}
                slideX={tabPanelMotionDefaults.slideX}
                durationSec={durationSec}
                prefersReducedMotion={prefersReducedMotion}
              >
                {activePanel}
              </AnimatedTabPanel>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </TabsPanelsContext.Provider>
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, TabsPanels, tabsListVariants };
