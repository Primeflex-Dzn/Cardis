"use client";

import { useState } from "react";
import {
  AddressBook,
  ArrowsCounterClockwise,
  CloudSlash,
  Fire,
  Image as ImageIcon,
  PaintBrush,
  PenNib,
  PencilSimpleLine,
  Plus,
  QrCode,
  Question,
  SketchLogo,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/ui/panel";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ComponentShowcase() {
  const [switchOn, setSwitchOn] = useState(true);
  const [switchOff, setSwitchOff] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <Panel variant="surface" className="flex flex-col gap-4 border border-border">
        <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
          Buttons
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Save changes</Button>
          <Button
            variant="secondary"
            leftIcon={<ArrowsCounterClockwise size={16} weight="bold" />}
          >
            Change card
          </Button>
          <Button variant="accent">Upgrade to Pro</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="dropdown">Download</Button>
          <Button
            variant="primary"
            disabled
            leftIcon={<CloudSlash size={16} weight="bold" />}
          >
            Save and continue
          </Button>
          <Button variant="secondary" size="sm">
            Small button
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label="Edit card name"
          >
            <PencilSimpleLine size={14} weight="bold" className="text-text-muted" />
          </Button>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel variant="surface" className="flex flex-col gap-4 border border-border">
          <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Inputs &amp; Labels
          </h3>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="ds-input-default">Full Name</Label>
              <Input id="ds-input-default" placeholder="Johnson Doe" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ds-input-toggle">
                <span>Website</span>
                <Switch
                  checked={switchOn}
                  onCheckedChange={setSwitchOn}
                  aria-label="Toggle Website"
                />
              </Label>
              <Input
                id="ds-input-toggle"
                defaultValue="www.moverr.com"
                readOnly
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ds-input-disabled">Disabled Field</Label>
              <Input
                id="ds-input-disabled"
                placeholder="Unavailable"
                disabled
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ds-textarea">Address</Label>
              <Textarea
                id="ds-textarea"
                placeholder="22 Baker street, Lagos Island"
              />
            </div>
          </div>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel variant="surface" className="flex flex-col gap-4 border border-border">
            <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Switches
            </h3>
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  data-testid="ds-switch-default-on"
                  checked={switchOn}
                  onCheckedChange={setSwitchOn}
                  aria-label="Active switch"
                />
                <span className="text-xs leading-4 text-text-muted">On</span>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  data-testid="ds-switch-default-off"
                  checked={switchOff}
                  onCheckedChange={setSwitchOff}
                  aria-label="Inactive switch"
                />
                <span className="text-xs leading-4 text-text-muted">Off</span>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  data-testid="ds-switch-sm-on"
                  size="sm"
                  checked={switchOn}
                  onCheckedChange={setSwitchOn}
                  aria-label="Small active switch"
                />
                <span className="text-xs leading-4 text-text-muted">
                  Small On
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  data-testid="ds-switch-sm-off"
                  size="sm"
                  checked={switchOff}
                  onCheckedChange={setSwitchOff}
                  aria-label="Small inactive switch"
                />
                <span className="text-xs leading-4 text-text-muted">
                  Small Off
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked disabled aria-label="Disabled on switch" />
                <span className="text-xs leading-4 text-text-muted">
                  Disabled On
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={false}
                  disabled
                  aria-label="Disabled off switch"
                />
                <span className="text-xs leading-4 text-text-muted">
                  Disabled Off
                </span>
              </div>
            </div>
          </Panel>

          <Panel variant="surface" className="flex flex-col gap-4 border border-border">
            <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Tabs (Panel Pills &amp; Segmented Control)
            </h3>
            <div className="flex flex-col gap-4">
              <Tabs defaultValue="information">
                <TabsList
                  variant="pills"
                  collapseInactive
                  data-testid="ds-panel-tabs"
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

              <Tabs defaultValue="back">
                <TabsList variant="segmented">
                  <TabsTrigger value="front">Front</TabsTrigger>
                  <TabsTrigger value="back">Back</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </Panel>

          <Panel variant="surface" className="flex flex-col gap-4 border border-border">
            <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
              Pills, Badges &amp; Tooltip
            </h3>
            <div className="flex flex-wrap items-center gap-6">
              <Badge variant="promo">
                <SketchLogo size={16} weight="bold" />
                Get pro
              </Badge>
              <Badge variant="chip" className="border border-border">
                <Fire
                  size={16}
                  weight="bold"
                  className="text-brand-accent"
                />
                What&apos;s new?
              </Badge>
              <div className="flex items-center gap-3">
                <Badge variant="accent">
                  <Plus size={14} weight="bold" />
                </Badge>
                <span className="text-[13px] leading-5 font-medium tracking-[-0.2px] text-text">
                  New card
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="accent-soft">
                  <PenNib size={14} weight="fill" />
                </Badge>
                <span className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
                  Edit card
                </span>
              </div>
              <Tooltip>
                <TooltipTrigger
                  aria-label="Help information"
                  className="inline-flex cursor-pointer items-center justify-center rounded-xs text-text-muted hover:text-text"
                >
                  <Question size={16} weight="bold" />
                </TooltipTrigger>
                <TooltipContent>
                  Edit your card details and toggle optional fields
                </TooltipContent>
              </Tooltip>
            </div>
          </Panel>
        </div>
      </div>

      <Panel
        variant="surface"
        className="flex flex-col gap-4 border border-border"
      >
        <h3 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
          Input states
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ds-state-default">
              <span>Default</span>
              <span className="rounded-xs bg-surface-muted px-1.5 py-0.5 text-[10px] leading-3 font-medium text-text">
                Paper
              </span>
            </Label>
            <Input id="ds-state-default" aria-label="Default input" />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="ds-state-focus">
              <span>Focus</span>
              <span className="rounded-xs bg-surface-muted px-1.5 py-0.5 text-[10px] leading-3 font-medium text-text">
                Paper
              </span>
            </Label>
            <Input
              id="ds-state-focus"
              data-state="focus"
              aria-label="Focus input"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="ds-state-filled">
              <span>Filled</span>
              <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
                Derived
              </span>
            </Label>
            <Input
              id="ds-state-filled"
              defaultValue="Johnson Doe"
              readOnly
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="ds-state-error">
              <span>Error</span>
              <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
                Derived
              </span>
            </Label>
            <Input
              id="ds-state-error"
              data-state="error"
              aria-invalid="true"
              defaultValue="jonedoe100"
              readOnly
            />
            <FieldError>Enter a valid email address</FieldError>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="ds-state-disabled">
              <span>Disabled</span>
              <span className="rounded-xs bg-brand-accent-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-brand-accent-foreground">
                Derived
              </span>
            </Label>
            <Input
              id="ds-state-disabled"
              disabled
              defaultValue="Unavailable"
            />
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel variant="surface" className="flex flex-col gap-2 border border-border">
          <span className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Panel (surface)
          </span>
          <p className="text-xs leading-4 tracking-[-0.2px] text-text-muted">
            White floating container (`bg-surface`, `rounded-xl`, `p-4`).
          </p>
        </Panel>
        <Panel variant="subtle" className="flex flex-col gap-2 border border-border">
          <span className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
            Panel (subtle)
          </span>
          <p className="text-xs leading-4 tracking-[-0.2px] text-text-muted">
            Subtle workspace backdrop (`bg-surface-subtle`, `rounded-xl`, `p-4`).
          </p>
        </Panel>
      </div>
    </div>
  );
}
