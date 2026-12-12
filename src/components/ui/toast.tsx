"use client";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { CheckCircle, Info, Warning, X, XCircle } from "@phosphor-icons/react";
import { cn } from "cn";
import {
  motionDurations,
  toastMotionDefaults,
  useMotionTimeScale,
  usePrefersReducedMotion,
} from "@/design-system/motion";

export type ToastVariant = "default" | "success" | "warning" | "error";

export interface ToastActionOption {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  id?: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  action?: ToastActionOption;
}

interface ToastItemData {
  variant: ToastVariant;
  action?: ToastActionOption;
}

interface InternalToastPayload {
  id: string;
  title: string;
  description?: string;
  type: ToastVariant;
  timeout: number;
  priority: "low" | "high";
  data: ToastItemData;
  actionProps?: React.ComponentPropsWithoutRef<"button">;
  onClose: () => void;
}

const rawToastManager = ToastPrimitive.createToastManager<ToastItemData>();

const activeIds = new Set<string>();
const pendingQueue: InternalToastPayload[] = [];
let autoIdCounter = 0;

function nextAutoToastId(): string {
  autoIdCounter += 1;
  return `cardis-toast-${autoIdCounter}`;
}

function flushQueue(): void {
  while (
    activeIds.size < toastMotionDefaults.maxVisible &&
    pendingQueue.length > 0
  ) {
    const next = pendingQueue.shift();
    if (!next) break;
    activeIds.add(next.id);
    rawToastManager.add(next);
  }
}

function buildPayload(id: string, options: ToastOptions): InternalToastPayload {
  const variant: ToastVariant = options.variant ?? "default";
  const timeout = options.duration ?? toastMotionDefaults.durations[variant];
  const priority: "low" | "high" = variant === "error" ? "high" : "low";
  const action = options.action;

  return {
    id,
    title: options.title,
    description: options.description,
    type: variant,
    timeout,
    priority,
    data: { variant, action },
    actionProps: action
      ? {
          children: action.label,
          onClick: () => {
            action.onClick();
            dismissToast(id);
          },
        }
      : undefined,
    onClose: () => {
      if (activeIds.delete(id)) {
        flushQueue();
      }
    },
  };
}

function showToast(options: ToastOptions): string {
  const id = options.id ?? nextAutoToastId();
  const payload = buildPayload(id, options);

  if (activeIds.has(id)) {
    rawToastManager.add(payload);
    return id;
  }

  const queuedIndex = pendingQueue.findIndex((item) => item.id === id);
  if (queuedIndex !== -1) {
    pendingQueue[queuedIndex] = payload;
    return id;
  }

  if (activeIds.size < toastMotionDefaults.maxVisible) {
    activeIds.add(id);
    rawToastManager.add(payload);
  } else {
    pendingQueue.push(payload);
  }

  return id;
}

function dismissToast(id: string): void {
  const queuedIndex = pendingQueue.findIndex((item) => item.id === id);
  if (queuedIndex !== -1) {
    pendingQueue.splice(queuedIndex, 1);
  }
  if (activeIds.has(id)) {
    rawToastManager.close(id);
  }
}

function dismissAllToasts(): void {
  pendingQueue.length = 0;
  activeIds.clear();
  rawToastManager.close();
}

export interface ToastCallable {
  (options: ToastOptions): string;
  default: (options: Omit<ToastOptions, "variant">) => string;
  success: (options: Omit<ToastOptions, "variant">) => string;
  warning: (options: Omit<ToastOptions, "variant">) => string;
  error: (options: Omit<ToastOptions, "variant">) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

export const toast: ToastCallable = Object.assign(showToast, {
  default: (options: Omit<ToastOptions, "variant">) =>
    showToast({ ...options, variant: "default" }),
  success: (options: Omit<ToastOptions, "variant">) =>
    showToast({ ...options, variant: "success" }),
  warning: (options: Omit<ToastOptions, "variant">) =>
    showToast({ ...options, variant: "warning" }),
  error: (options: Omit<ToastOptions, "variant">) =>
    showToast({ ...options, variant: "error" }),
  dismiss: dismissToast,
  dismissAll: dismissAllToasts,
});

function ToastVariantIcon({ variant }: { variant: ToastVariant }) {
  switch (variant) {
    case "success":
      return (
        <CheckCircle
          size={16}
          weight="bold"
          className="mt-0.5 shrink-0 text-success"
          aria-hidden="true"
        />
      );
    case "warning":
      return (
        <Warning
          size={16}
          weight="bold"
          className="mt-0.5 shrink-0 text-warning"
          aria-hidden="true"
        />
      );
    case "error":
      return (
        <XCircle
          size={16}
          weight="bold"
          className="mt-0.5 shrink-0 text-danger"
          aria-hidden="true"
        />
      );
    case "default":
    default:
      return (
        <Info
          size={16}
          weight="bold"
          className="mt-0.5 shrink-0 text-info"
          aria-hidden="true"
        />
      );
  }
}

function ToastViewportList() {
  const { toasts } = ToastPrimitive.useToastManager<ToastItemData>();

  return toasts.map((item) => {
    const variant: ToastVariant =
      item.data?.variant ??
      (item.type === "success" ||
      item.type === "warning" ||
      item.type === "error"
        ? item.type
        : "default");
    const hasAction = Boolean(item.data?.action || item.actionProps);

    return (
      <ToastPrimitive.Root
        key={item.id}
        toast={item}
        data-slot="toast-root"
        data-toast-id={item.id}
        data-variant={variant}
        className={cn(
          "pointer-events-auto absolute right-0 bottom-0 w-full rounded-lg border p-3 shadow-popover outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40",
          variant === "warning"
            ? "border-warning-border bg-warning-soft"
            : "border-border bg-surface"
        )}
      >
        <ToastPrimitive.Content
          data-slot="toast-content"
          className="flex items-start gap-2.5"
        >
          <ToastVariantIcon variant={variant} />

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {item.title ? (
              <ToastPrimitive.Title
                data-slot="toast-title"
                className={cn(
                  "text-[13px] leading-5 font-medium tracking-[-0.2px]",
                  variant === "warning" ? "text-warning" : "text-text"
                )}
              >
                {item.title}
              </ToastPrimitive.Title>
            ) : null}
            {item.description ? (
              <ToastPrimitive.Description
                data-slot="toast-description"
                className="text-xs leading-4 tracking-[-0.2px] text-text-muted"
              >
                {item.description}
              </ToastPrimitive.Description>
            ) : null}
          </div>

          {hasAction ? (
            <ToastPrimitive.Action
              data-slot="toast-action"
              className="inline-flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-secondary px-2 text-xs leading-4 font-medium tracking-[-0.2px] text-text transition-colors duration-[var(--motion-duration-fast)] hover:bg-surface-muted outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 motion-reduce:transition-none"
            />
          ) : null}

          <ToastPrimitive.Close
            data-slot="toast-close"
            aria-label="Dismiss notification"
            className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-xs text-text-muted transition-colors duration-[var(--motion-duration-fast)] hover:bg-surface-muted hover:text-text outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 motion-reduce:transition-none"
          >
            <X size={14} weight="bold" aria-hidden="true" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  });
}

export function Toaster() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const timeScale = useMotionTimeScale();

  const transitionStyle = {
    "--toast-transition-duration": `${motionDurations.base * timeScale}ms`,
    "--toast-reduced-duration": `${motionDurations.fast * timeScale}ms`,
  } as React.CSSProperties;

  return (
    <ToastPrimitive.Provider
      toastManager={rawToastManager}
      timeout={toastMotionDefaults.durations.default}
      limit={toastMotionDefaults.maxVisible}
    >
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toast-viewport"
          data-reduced-motion={prefersReducedMotion ? "true" : undefined}
          style={transitionStyle}
          className="pointer-events-none fixed right-[var(--toast-viewport-offset)] bottom-[var(--toast-viewport-offset)] z-50 w-[min(var(--toast-max-width),calc(100vw-var(--toast-viewport-offset)*2))] outline-none"
        >
          <ToastViewportList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}
