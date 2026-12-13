import Link from "next/link";
import type { ReactNode } from "react";
import {
  AddressBook,
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowsCounterClockwise,
  CaretDown,
  CloudSlash,
  CreditCard,
  Fire,
  Image as ImageIcon,
  Lightning,
  Link as LinkIcon,
  LinkBreak,
  PaintBrush,
  PenNib,
  PencilSimpleLine,
  Plus,
  QrCode,
  Question,
  SketchLogo,
  Stack,
  Warning,
} from "@phosphor-icons/react/dist/ssr";
import { Panel } from "@/components/ui/panel";
import {
  borderTokens,
  colorTokens,
  iconAllowedWeights,
  iconDefaultWeight,
  iconInventory,
  iconTokens,
  layoutTokens,
  motionTokens,
  radiusTokens,
  shadowTokens,
  spacingTokens,
  typographyTokens,
  type IconInventoryItem,
  type TokenStatus,
} from "@/design-system/tokens";
import { ColorsTabShowcase } from "./ColorsTabShowcase";
import { ComponentShowcase } from "./ComponentShowcase";
import { MotionShowcase } from "./MotionShowcase";
import { TemplateEngineShowcase } from "./TemplateEngineShowcase";
import { ToastShowcase } from "./ToastShowcase";
import { TooltipShowcase } from "./TooltipShowcase";

function StatusTag({ status }: { status: TokenStatus }) {
  const styles =
    status === "paper"
      ? "bg-surface-muted text-text"
      : status === "reference"
        ? "bg-primary text-primary-foreground"
        : "bg-brand-accent-soft text-brand-accent-foreground";
  const label =
    status === "paper"
      ? "Paper"
      : status === "reference"
        ? "Reference"
        : "Derived";

  return (
    <span
      className={`inline-flex items-center rounded-xs px-1.5 py-0.5 text-[10px] leading-3 font-medium ${styles}`}
    >
      {label}
    </span>
  );
}

function renderServerPhosphorIcon(item: IconInventoryItem): ReactNode {
  const size = item.sizeToken === "icon-sm" ? 14 : 16;
  const weight = item.weight;

  switch (item.phosphorName) {
    case "Plus":
      return <Plus size={size} weight={weight} />;
    case "Lightning":
      return <Lightning size={size} weight={weight} />;
    case "Stack":
      return <Stack size={size} weight={weight} />;
    case "CreditCard":
      return <CreditCard size={size} weight={weight} />;
    case "PencilSimpleLine":
      return <PencilSimpleLine size={size} weight={weight} />;
    case "SketchLogo":
      return <SketchLogo size={size} weight={weight} />;
    case "Fire":
      return <Fire size={size} weight={weight} />;
    case "PenNib":
      return <PenNib size={size} weight={weight} />;
    case "Question":
      return <Question size={size} weight={weight} />;
    case "AddressBook":
      return <AddressBook size={size} weight={weight} />;
    case "PaintBrush":
      return <PaintBrush size={size} weight={weight} />;
    case "Image":
      return <ImageIcon size={size} weight={weight} />;
    case "QrCode":
      return <QrCode size={size} weight={weight} />;
    case "CloudSlash":
      return <CloudSlash size={size} weight={weight} />;
    case "CaretDown":
      return <CaretDown size={size} weight={weight} />;
    case "ArrowsCounterClockwise":
      return <ArrowsCounterClockwise size={size} weight={weight} />;
    case "Link":
      return <LinkIcon size={size} weight={weight} />;
    case "LinkBreak":
      return <LinkBreak size={size} weight={weight} />;
    case "ArrowCounterClockwise":
      return <ArrowCounterClockwise size={size} weight={weight} />;
    case "Warning":
      return <Warning size={size} weight={weight} />;
    default:
      return null;
  }
}

export default function DesignSystemPage() {
  return (
    <main className="min-h-screen bg-canvas px-6 py-8 text-text">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <header className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl leading-7 font-semibold tracking-[-0.2px] text-text">
              Cardis Design System
            </h1>
            <p className="text-xs leading-4 tracking-[-0.2px] text-text-muted">
              Extracted from Paper (&ldquo;Screen 01 - Edit card -
              Information&rdquo;, 1440 × 720) via src/design-system/tokens.ts
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border bg-surface px-3 text-[13px] leading-5 font-medium tracking-[-0.2px] text-text transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft size={14} weight="bold" />
            Back to Home
          </Link>
        </header>

        {/* Colors */}
        <section className="flex flex-col gap-4">
          <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Colors ({colorTokens.length} tokens)
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {colorTokens.map((token) => (
              <Panel
                key={token.name}
                variant="surface"
                className="flex items-start gap-3 border border-border"
              >
                <div
                  className="size-10 shrink-0 rounded-md border border-border"
                  style={{ background: `var(${token.cssVar})` }}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] leading-5 font-medium tracking-[-0.2px] text-text">
                        {token.name}
                      </span>
                      <code className="font-mono text-xs text-text-muted">
                        {token.value}
                      </code>
                    </div>
                    <StatusTag status={token.status} />
                  </div>
                  <code className="font-mono text-[11px] text-text-muted">
                    {token.cssVar}
                  </code>
                  <p className="text-xs leading-4 text-text-muted">
                    {token.role}
                  </p>
                  <p className="text-[11px] leading-4 text-text-muted">
                    Source: {token.source}
                  </p>
                </div>
              </Panel>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="flex flex-col gap-4">
          <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Typography (UI Font: Geist)
          </h2>
          <Panel
            variant="surface"
            className="flex flex-col divide-y divide-border border border-border p-0"
          >
            {typographyTokens.map((t) => (
              <div
                key={t.name}
                className="flex flex-col gap-1 px-4 py-3 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      style={{
                        fontSize: t.fontSize,
                        fontWeight: t.fontWeight,
                        lineHeight: t.lineHeight,
                        letterSpacing: t.letterSpacing,
                      }}
                      className="text-text"
                    >
                      {t.name} — The quick brown fox jumps over the lazy dog
                    </span>
                    <StatusTag status={t.status} />
                  </div>
                  <span className="text-xs leading-4 text-text-muted">
                    {t.role} · Source: {t.source}
                  </span>
                </div>
                <code className="shrink-0 font-mono text-xs text-text-muted">
                  {t.fontFamily} {t.fontSize}/{t.lineHeight} · w{t.fontWeight} ·{" "}
                  {t.letterSpacing}
                </code>
              </div>
            ))}
          </Panel>
        </section>

        {/* Spacing */}
        <section className="flex flex-col gap-4">
          <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Spacing Scale (2px / 4px increments)
          </h2>
          <Panel
            variant="surface"
            className="flex flex-col gap-2.5 border border-border"
          >
            {spacingTokens.map((s) => (
              <div key={s.name} className="grid grid-cols-12 items-center gap-3">
                <code className="col-span-2 font-mono text-xs text-text">
                  {s.name}
                </code>
                <code className="col-span-1 font-mono text-xs text-text-muted">
                  {s.value}
                </code>
                <div className="col-span-2 flex items-center">
                  <div
                    className="h-3 rounded-xs bg-brand-accent"
                    style={{ width: `var(${s.cssVar})` }}
                  />
                </div>
                <span className="col-span-6 text-xs leading-4 text-text-muted">
                  {s.role}
                </span>
                <div className="col-span-1 flex justify-end">
                  <StatusTag status={s.status} />
                </div>
              </div>
            ))}
          </Panel>
        </section>

        {/* Radii, Borders & Shadows */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel
            variant="surface"
            className="flex flex-col gap-4 border border-border"
          >
            <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Radii &amp; Borders
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {radiusTokens.map((r) => (
                <div
                  key={r.name}
                  className="flex flex-col items-center gap-1.5 rounded-md bg-surface-subtle p-3"
                >
                  <div
                    className="size-12 border border-border bg-surface"
                    style={{ borderRadius: `var(${r.cssVar})` }}
                  />
                  <code className="font-mono text-xs text-text">{r.name}</code>
                  <div className="flex items-center gap-1.5">
                    <code className="font-mono text-[11px] text-text-muted">
                      {r.value}
                    </code>
                    <StatusTag status={r.status} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 border-t border-border pt-3">
              {borderTokens.map((b) => (
                <div key={b.name} className="flex items-center gap-2">
                  <div
                    className="size-6 rounded-xs border-brand-accent"
                    style={{
                      borderWidth: `var(${b.cssVar})`,
                      borderStyle: "solid",
                    }}
                  />
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <code className="font-mono text-xs text-text">
                        {b.name}
                      </code>
                      <StatusTag status={b.status} />
                    </div>
                    <span className="text-[11px] text-text-muted">
                      {b.value} · {b.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            variant="surface"
            className="flex flex-col gap-4 border border-border"
          >
            <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Shadows &amp; Layout Dimensions
            </h2>
            <div className="flex flex-col gap-3">
              {shadowTokens.map((sh) => (
                <div
                  key={sh.name}
                  className="flex items-center justify-between gap-2 rounded-md bg-surface-subtle p-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="size-10 shrink-0 rounded-md bg-surface"
                      style={{ boxShadow: `var(${sh.cssVar})` }}
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-xs text-text">
                          {sh.name}
                        </code>
                        <StatusTag status={sh.status} />
                      </div>
                      <span className="text-xs text-text-muted">{sh.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1.5 border-t border-border pt-3">
              {layoutTokens.map((l) => (
                <div
                  key={l.name}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <code className="font-mono text-text">{l.cssVar}</code>
                  <span className="flex-1 text-text-muted">{l.role}</span>
                  <StatusTag status={l.status} />
                  <code className="font-mono text-text">{l.value}</code>
                </div>
              ))}
            </div>
          </Panel>
        </section>

        {/* Icons */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Icons (Phosphor — {iconInventory.length} icons, allowed:{" "}
              {iconAllowedWeights.join(", ")}, default: {iconDefaultWeight})
            </h2>
            <div className="flex items-center gap-3">
              {iconTokens.map((it) => (
                <div key={it.name} className="flex items-center gap-1.5">
                  <code className="font-mono text-xs text-text-muted">
                    {it.cssVar}: {it.value}
                  </code>
                  <StatusTag status={it.status} />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {iconInventory.map((item) => (
              <Panel
                key={item.id}
                variant="surface"
                className="flex items-center gap-3 border border-border"
              >
                <div
                  className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-muted"
                  style={{ color: `var(--${item.colorToken})` }}
                >
                  {renderServerPhosphorIcon(item)}
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] leading-5 font-medium tracking-[-0.2px] text-text">
                      {item.phosphorName}
                    </span>
                    <code className="font-mono text-[11px] text-text-muted">
                      {item.weight} · {item.sizeToken}
                    </code>
                  </div>
                  <p className="truncate text-xs leading-4 text-text-muted">
                    {item.usage}
                  </p>
                  <span className="text-[11px] text-text-muted">
                    Confidence: {item.confidence}
                  </span>
                </div>
              </Panel>
            ))}
          </div>
        </section>

        {/* Components */}
        <section className="flex flex-col gap-4">
          <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Components (Variants &amp; States)
          </h2>
          <ComponentShowcase />
        </section>

        {/* Toast */}
        <section className="flex flex-col gap-4">
          <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Toast Notifications (Sonner richColors, danger error override)
          </h2>
          <ToastShowcase />
        </section>

        {/* Tooltip */}
        <section className="flex flex-col gap-4">
          <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Tooltip (Shared traveling surface — transitions.dev reference)
          </h2>
          <TooltipShowcase />
        </section>

        {/* Motion */}
        <section className="flex flex-col gap-4">
          <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Motion ({motionTokens.length} CSS tokens + 3 spring presets)
          </h2>
          <MotionShowcase />
        </section>

        {process.env.NODE_ENV === "development" ? (
          <>
            <section className="flex flex-col gap-4">
              <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
                Template engine (Dev fixture)
              </h2>
              <TemplateEngineShowcase />
            </section>
            <section className="flex flex-col gap-4">
              <h2 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
                Colors tab showcase (Dev fixture)
              </h2>
              <ColorsTabShowcase />
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
