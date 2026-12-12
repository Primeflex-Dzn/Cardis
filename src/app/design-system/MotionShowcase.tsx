"use client";

import { useState } from "react";
import {
  AddressBook,
  ArrowsLeftRight,
  Image as ImageIcon,
  PaintBrush,
  QrCode,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FlipCard, type FlipCardSide } from "@/components/ui/flip-card";
import { MagneticCard } from "@/components/ui/magnetic-card";
import { Panel } from "@/components/ui/panel";
import { Tabs, TabsContent, TabsList, TabsPanels, TabsTrigger } from "@/components/ui/tabs";
import {
  motionPropSpecs,
  motionTokenSpecs,
  useMotionTimeScale,
  usePrefersReducedMotion,
} from "@/design-system/motion";

export function MotionShowcase() {
  const [flipSide, setFlipSide] = useState<FlipCardSide>("front");
  const prefersReducedMotion = usePrefersReducedMotion();
  const timeScale = useMotionTimeScale();

  return (
    <div className="flex flex-col gap-6">
      <Panel
        variant="subtle"
        className="flex flex-wrap items-center justify-between gap-3 border border-border"
      >
        <div className="flex flex-col gap-1">
          <p className="text-[13px] leading-5 font-medium tracking-[-0.2px] text-text">
            Motion debugging &amp; accessibility
          </p>
          <p className="text-xs leading-4 tracking-[-0.2px] text-text-muted">
            Append <code className="font-mono text-text">?motion=slow</code> in
            development to run all durations and springs 5x slower (current
            scale:{" "}
            <code className="font-mono text-text">{timeScale}x</code>). Under{" "}
            <code className="font-mono text-text">prefers-reduced-motion</code>{" "}
            (currently{" "}
            <code className="font-mono text-text">
              {prefersReducedMotion ? "reduced" : "full"}
            </code>
            ), tilt and sheen turn off, FlipCard crossfades, and tab fills
            swap without sliding.
          </p>
        </div>
        <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
          All tokens Derived
        </span>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* FlipCard Demo */}
        <Panel
          variant="surface"
          className="flex flex-col justify-between gap-4 border border-border"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
                FlipCard
              </h3>
              <p className="text-xs leading-4 text-text-muted">
                3D Y-axis spring rotation with continuous non-rotating shadow
              </p>
            </div>
            <Button
              data-testid="ds-flip-toggle"
              variant="secondary"
              size="sm"
              leftIcon={<ArrowsLeftRight size={14} weight="bold" />}
              onClick={() =>
                setFlipSide((prev) => (prev === "front" ? "back" : "front"))
              }
            >
              Show {flipSide === "front" ? "Back" : "Front"}
            </Button>
          </div>

          <div className="mx-auto w-full max-w-sm py-2">
            <FlipCard
              data-testid="ds-flip-card"
              side={flipSide}
              shadow="elevated"
              front={
                <div className="flex aspect-[595/340] w-full flex-col justify-between rounded-md bg-primary p-5 text-primary-foreground">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-primary-foreground/70">
                      FRONT FACE
                    </span>
                    <Badge variant="promo">Side A</Badge>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">Cardis Front</span>
                    <span className="text-xs text-primary-foreground/70">
                      0° rest transform: none
                    </span>
                  </div>
                </div>
              }
              back={
                <div className="flex aspect-[595/340] w-full flex-col justify-between rounded-md border border-border bg-surface p-5 text-text">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-text-muted">
                      BACK FACE
                    </span>
                    <Badge variant="accent-soft">Side B</Badge>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">Cardis Back</span>
                    <span className="text-xs text-text-muted">
                      Pre-rotated 180° — never mirrored
                    </span>
                  </div>
                </div>
              }
            />
          </div>
        </Panel>

        {/* Sliding Selected-Tab Fill Demo */}
        <Panel
          variant="surface"
          className="flex flex-col gap-4 border border-border"
        >
          <div>
            <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Tabs — Sliding Selected-Tab Fill
            </h3>
            <p className="text-xs leading-4 text-text-muted">
              Per-instance LayoutGroup scope with synchronized width &amp; icon
              transitions
            </p>
          </div>

          <div className="flex flex-col gap-5 py-2">
            <div className="flex flex-col gap-2">
              <span className="text-xs leading-4 text-text-muted">
                Panel Pills (icon expands on active, text-only when inactive)
              </span>
              <Tabs defaultValue="information">
                <TabsList
                  variant="pills"
                  iconOnActiveOnly
                  data-testid="ds-motion-panel-tabs"
                >
                  <TabsTrigger
                    value="information"
                    icon={<AddressBook size={16} weight="bold" />}
                    label="Information"
                  />
                  <TabsTrigger
                    value="colors"
                    icon={<PaintBrush size={16} weight="bold" />}
                    label="Colors"
                  />
                  <TabsTrigger
                    value="upload"
                    icon={<ImageIcon size={16} weight="bold" />}
                    label="Upload"
                  />
                  <TabsTrigger
                    value="qr"
                    icon={<QrCode size={16} weight="bold" />}
                    label="QR code"
                  />
                </TabsList>
              </Tabs>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs leading-4 text-text-muted">
                Segmented Control (elevated surface slides cleanly)
              </span>
              <Tabs defaultValue="front">
                <TabsList
                  variant="segmented"
                  data-testid="ds-motion-segmented-tabs"
                >
                  <TabsTrigger value="front">Front</TabsTrigger>
                  <TabsTrigger value="back">Back</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </Panel>
      </div>

        {/* MagneticCard 3 Variants */}
      <Panel
        variant="surface"
        className="flex flex-col gap-4 border border-border"
      >
        <div>
          <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            MagneticCard (Three Variants)
          </h3>
          <p className="text-xs leading-4 text-text-muted">
            Activates within 24px of untransformed bounds, shifts shadow
            opposite to tilt, and clears to transform: none at rest.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <MagneticCard
            data-testid="ds-magnetic-tilt-pull"
            restShadow="elevated"
          >
            <div className="flex aspect-[595/340] w-full flex-col justify-between rounded-md border border-border bg-surface p-4">
              <span className="text-xs font-medium text-text-muted">
                Tilt &amp; Pull (Default)
              </span>
              <span className="text-xs text-text-muted">
                maxTilt 8° · pull 6px · scale 1.02 · sheen off
              </span>
            </div>
          </MagneticCard>

          <MagneticCard
            data-testid="ds-magnetic-sheen"
            sheen
            restShadow="elevated"
          >
            <div className="flex aspect-[595/340] w-full flex-col justify-between rounded-md bg-primary p-4 text-primary-foreground">
              <span className="text-xs font-medium text-primary-foreground/80">
                Tilt, Pull &amp; Sheen
              </span>
              <span className="text-xs text-primary-foreground/70">
                maxTilt 8° · pull 6px · scale 1.02 · sheenOpacity 0.12
              </span>
            </div>
          </MagneticCard>

          <MagneticCard
            data-testid="ds-magnetic-tilt-only"
            pull={0}
            scale={1}
            restShadow="elevated"
          >
            <div className="flex aspect-[595/340] w-full flex-col justify-between rounded-md border border-border bg-surface-subtle p-4">
              <span className="text-xs font-medium text-text-muted">
                Tilt Only
              </span>
              <span className="text-xs text-text-muted">
                maxTilt 8° · pull 0px · scale 1 · sheen off
              </span>
            </div>
          </MagneticCard>
        </div>
      </Panel>

      {/* TabsPanels Demo (3 Varying Heights) */}
      <Panel
        variant="surface"
        data-testid="ds-tabs-panels-demo"
        className="flex flex-col gap-4 border border-border"
      >
        <div>
          <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            TabsPanels — Directional Slide &amp; Fade (Varying Heights)
          </h3>
          <p className="text-xs leading-4 text-text-muted">
            Direction derives automatically from tab order (+32px / -32px with
            base 250ms &amp; standard easing), overlapping cleanly during exit
            and adapting smoothly across different panel heights.
          </p>
        </div>

        <Tabs defaultValue="overview" className="flex flex-col gap-4">
          <TabsList variant="pills" data-testid="ds-motion-panels-tabs">
            <TabsTrigger value="overview" label="Overview" />
            <TabsTrigger value="details" label="Details" />
            <TabsTrigger value="preferences" label="Preferences" />
          </TabsList>

          <TabsPanels className="rounded-lg border border-border bg-surface-subtle p-4">
            <TabsContent value="overview">
              <div
                data-testid="ds-panels-overview"
                className="flex flex-col gap-1"
              >
                <span className="text-[13px] leading-5 font-medium text-text">
                  Overview (Compact — 1 row)
                </span>
                <p className="text-xs leading-4 text-text-muted">
                  Short summary block for direction baseline comparison.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="details">
              <div
                data-testid="ds-panels-details"
                className="flex flex-col gap-3"
              >
                <span className="text-[13px] leading-5 font-medium text-text">
                  Details (Medium — 3 rows)
                </span>
                <p className="text-xs leading-4 text-text-muted">
                  Row 1: Typography and spacing tokens resolve cleanly.
                </p>
                <p className="text-xs leading-4 text-text-muted">
                  Row 2: Entering panel pushes container height cleanly while
                  exiting panel overlaps via absolute positioning.
                </p>
                <p className="text-xs leading-4 text-text-muted">
                  Row 3: Try ?motion=slow to inspect mid-transition overlap.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="preferences">
              <div
                data-testid="ds-panels-preferences"
                className="flex flex-col gap-3"
              >
                <span className="text-[13px] leading-5 font-medium text-text">
                  Preferences (Tall — 5 rows)
                </span>
                <p className="text-xs leading-4 text-text-muted">
                  Item 1: Base UI keepMounted preserves aria-labelledby &amp;
                  aria-controls.
                </p>
                <p className="text-xs leading-4 text-text-muted">
                  Item 2: Exiting panel receives aria-hidden and inert while
                  leaving.
                </p>
                <p className="text-xs leading-4 text-text-muted">
                  Item 3: Under prefers-reduced-motion, slide becomes 0px and
                  crossfades in 150ms.
                </p>
                <p className="text-xs leading-4 text-text-muted">
                  Item 4: Rapid clicks retarget smoothly without jumps.
                </p>
                <p className="text-xs leading-4 text-text-muted">
                  Item 5: Focus remains on the activated tab trigger.
                </p>
              </div>
            </TabsContent>
          </TabsPanels>
        </Tabs>
      </Panel>

      {/* Token & Prop Tables */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel
          variant="surface"
          className="flex flex-col gap-3 border border-border"
        >
          <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Motion Tokens ({motionTokenSpecs.length} tokens)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-text-muted">
                  <th className="py-2 pr-3 font-medium">Token</th>
                  <th className="py-2 pr-3 font-medium">Value</th>
                  <th className="py-2 pr-3 font-medium">Role</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {motionTokenSpecs.map((token) => (
                  <tr key={`${token.category}-${token.name}`}>
                    <td className="py-2 pr-3 font-mono text-text">
                      {token.category.toLowerCase()}.{token.name}
                    </td>
                    <td className="py-2 pr-3 font-mono text-text-muted">
                      {token.value}
                    </td>
                    <td className="py-2 pr-3 text-text-muted">{token.role}</td>
                    <td className="py-2">
                      <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
                        Derived
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          variant="surface"
          className="flex flex-col gap-3 border border-border"
        >
          <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Motion Component Prop Defaults
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-text-muted">
                  <th className="py-2 pr-3 font-medium">Component</th>
                  <th className="py-2 pr-3 font-medium">Prop</th>
                  <th className="py-2 pr-3 font-medium">Default</th>
                  <th className="py-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {motionPropSpecs.map((item) => (
                  <tr key={`${item.component}-${item.prop}`}>
                    <td className="py-2 pr-3 font-medium text-text">
                      {item.component}
                    </td>
                    <td className="py-2 pr-3 font-mono text-text">
                      {item.prop}
                    </td>
                    <td className="py-2 pr-3 font-mono text-text-muted">
                      {item.defaultValue}
                    </td>
                    <td className="py-2 text-text-muted">{item.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
