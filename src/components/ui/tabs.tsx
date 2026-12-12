"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { cn } from "cn";
import {
  resolveSpring,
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

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
