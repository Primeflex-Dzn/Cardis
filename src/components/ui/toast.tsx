"use client";

import type React from "react";
import { Warning } from "@phosphor-icons/react";
import {
  Toaster as SonnerToaster,
  toast as sonnerToast,
  type ExternalToast,
} from "sonner";
import { toastMotionDefaults } from "@/design-system/motion";

/**
 * The only module in `src/` allowed to import from "sonner"
 * (enforced by `pnpm check:ui-hardcoded`).
 *
 * Toasts use Sonner's richColors structure with Cardis danger tokens scoped
 * to error toasts, and Sonner's default font, duration, and motion as an
 * explicit exception to the design system.
 */

export interface ToastActionOption {
  label: string;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export interface ToastOptions {
  title: string;
  description?: string;
  action?: ToastActionOption;
  cancel?: ToastActionOption;
}

export type ToastInput = string | ToastOptions;

function toSonnerArgs(input: ToastInput): [string, ExternalToast | undefined] {
  if (typeof input === "string") {
    return [input, undefined];
  }
  const hasData =
    input.description !== undefined ||
    input.action !== undefined ||
    input.cancel !== undefined;
  if (!hasData) {
    return [input.title, undefined];
  }
  return [
    input.title,
    {
      description: input.description,
      action: input.action,
      cancel: input.cancel,
    },
  ];
}

export interface ToastCallable {
  (input: ToastInput): string | number;
  message: (input: ToastInput) => string | number;
  success: (input: ToastInput) => string | number;
  info: (input: ToastInput) => string | number;
  warning: (input: ToastInput) => string | number;
  error: (input: ToastInput) => string | number;
  dismiss: (id?: string | number) => void;
}

const message = (input: ToastInput) =>
  sonnerToast.message(...toSonnerArgs(input));

export const toast: ToastCallable = Object.assign(message, {
  message,
  success: (input: ToastInput) => sonnerToast.success(...toSonnerArgs(input)),
  info: (input: ToastInput) => sonnerToast.info(...toSonnerArgs(input)),
  warning: (input: ToastInput) => sonnerToast.warning(...toSonnerArgs(input)),
  error: (input: ToastInput) => sonnerToast.error(...toSonnerArgs(input)),
  dismiss: (id?: string | number) => {
    sonnerToast.dismiss(id);
  },
});

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      offset="var(--toast-viewport-offset)"
      visibleToasts={toastMotionDefaults.maxVisible}
      theme="light"
      richColors
      style={
        {
          "--width": "var(--toast-width)",
          "--error-bg": "var(--danger-soft)",
          "--error-border": "var(--danger-border)",
          "--error-text": "var(--danger)",
        } as React.CSSProperties
      }
      icons={{
        error: (
          <Warning
            size={16}
            weight="fill"
            className="text-danger"
            aria-hidden="true"
          />
        ),
      }}
    />
  );
}
