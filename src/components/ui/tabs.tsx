"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type TabValue = TabsPrimitive.Root.Props["value"];
type TabsVariant = VariantProps<typeof tabsListVariants>["variant"];

const TabsValueContext = React.createContext<TabValue>(undefined);

const TabsListContext = React.createContext<{
  variant: TabsVariant;
  collapseInactive: boolean;
}>({
  variant: "pills",
  collapseInactive: false,
});

function Tabs({
  className,
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  ...props
}: TabsPrimitive.Root.Props) {
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<TabValue>(defaultValue);
  const activeValue = value !== undefined ? value : uncontrolledValue;

  const handleValueChange: NonNullable<TabsPrimitive.Root.Props["onValueChange"]> = (
    nextValue,
    eventDetails
  ) => {
    if (value === undefined) {
      setUncontrolledValue(nextValue);
    }
    onValueChange?.(nextValue, eventDetails);
  };

  return (
    <TabsValueContext.Provider value={activeValue}>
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
    </TabsValueContext.Provider>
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
  collapseInactive = false,
  ...props
}: TabsPrimitive.List.Props &
  VariantProps<typeof tabsListVariants> & {
    collapseInactive?: boolean;
  }) {
  return (
    <TabsListContext.Provider
      value={{
        variant,
        collapseInactive: Boolean(collapseInactive && variant === "pills"),
      }}
    >
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        data-collapse-inactive={
          collapseInactive && variant === "pills" ? "true" : undefined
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
  const activeValue = React.useContext(TabsValueContext);
  const listContext = React.useContext(TabsListContext);

  if (listContext.collapseInactive && label !== undefined) {
    const isSelected = activeValue === props.value;

    const tabElement = (
      <TabsPrimitive.Tab
        data-slot="tabs-trigger"
        data-collapsed={isSelected ? "false" : "true"}
        aria-label={isSelected ? undefined : label}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          isSelected
            ? "h-8 gap-1 rounded-pill bg-surface-muted px-4 py-1.5 text-[13px] leading-5 tracking-[-0.2px] text-text"
            : "size-8 rounded-pill p-0 text-text-muted hover:text-text",
          className
        )}
        {...props}
      >
        {icon}
        {isSelected ? <span>{label}</span> : null}
      </TabsPrimitive.Tab>
    );

    return (
      <Tooltip disabled={isSelected}>
        <TooltipTrigger delay={0} render={tabElement} />
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=pills]/tabs-list:h-8 group-data-[variant=pills]/tabs-list:gap-1 group-data-[variant=pills]/tabs-list:rounded-pill group-data-[variant=pills]/tabs-list:px-4 group-data-[variant=pills]/tabs-list:py-1.5 group-data-[variant=pills]/tabs-list:text-[13px] group-data-[variant=pills]/tabs-list:leading-5 group-data-[variant=pills]/tabs-list:tracking-[-0.2px] group-data-[variant=pills]/tabs-list:text-text-muted group-data-[variant=pills]/tabs-list:hover:text-text group-data-[variant=pills]/tabs-list:data-active:bg-surface-muted group-data-[variant=pills]/tabs-list:data-active:text-text",
        "group-data-[variant=segmented]/tabs-list:h-8 group-data-[variant=segmented]/tabs-list:gap-1.5 group-data-[variant=segmented]/tabs-list:rounded-sm group-data-[variant=segmented]/tabs-list:px-3.5 group-data-[variant=segmented]/tabs-list:py-1.5 group-data-[variant=segmented]/tabs-list:text-[13px] group-data-[variant=segmented]/tabs-list:leading-5 group-data-[variant=segmented]/tabs-list:tracking-[-0.2px] group-data-[variant=segmented]/tabs-list:text-text-muted group-data-[variant=segmented]/tabs-list:hover:text-text group-data-[variant=segmented]/tabs-list:data-active:bg-surface group-data-[variant=segmented]/tabs-list:data-active:text-text group-data-[variant=segmented]/tabs-list:data-active:shadow-segment group-data-[variant=segmented]/tabs-list:data-active:ring-1 group-data-[variant=segmented]/tabs-list:data-active:ring-border-subtle group-data-[variant=segmented]/tabs-list:data-active:ring-inset",
        className
      )}
      {...props}
    >
      {icon}
      {label ?? children}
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
