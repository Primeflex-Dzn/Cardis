"use client";

import type React from "react";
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
 * Toasts intentionally use Sonner's default look, font, motion, and duration.
 * This is an explicit, documented exception to the design system.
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

function toSonnerData(options: ToastOptions): ExternalToast {
  return {
    description: options.description,
    action: options.action,
    cancel: options.cancel,
  };
}

export interface ToastCallable {
  (options: ToastOptions): string | number;
  message: (options: ToastOptions) => string | number;
  success: (options: ToastOptions) => string | number;
  info: (options: ToastOptions) => string | number;
  warning: (options: ToastOptions) => string | number;
  error: (options: ToastOptions) => string | number;
  dismiss: (id?: string | number) => void;
}

const message = (options: ToastOptions) =>
  sonnerToast.message(options.title, toSonnerData(options));

export const toast: ToastCallable = Object.assign(message, {
  message,
  success: (options: ToastOptions) =>
    sonnerToast.success(options.title, toSonnerData(options)),
  info: (options: ToastOptions) =>
    sonnerToast.info(options.title, toSonnerData(options)),
  warning: (options: ToastOptions) =>
    sonnerToast.warning(options.title, toSonnerData(options)),
  error: (options: ToastOptions) =>
    sonnerToast.error(options.title, toSonnerData(options)),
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
    />
  );
}
