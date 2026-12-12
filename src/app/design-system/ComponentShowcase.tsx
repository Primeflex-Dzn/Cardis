"use client";

import { useState } from "react";
import {
  AddressBook,
  ArrowsCounterClockwise,
  CloudSlash,
  Fire,
  Image as ImageIcon,
  Info,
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
import { Input, Textarea } from "@/components/ui/input";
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
                <span>Business Name</span>
                <Switch
                  checked={switchOn}
                  onCheckedChange={setSwitchOn}
                  aria-label="Toggle Business Name"
                />
              </Label>
              <Input
                id="ds-input-toggle"
                defaultValue="Moverr Studio"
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
                  checked={switchOn}
                  onCheckedChange={setSwitchOn}
                  aria-label="Active switch"
                />
                <span className="text-xs leading-4 text-text-muted">On</span>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={switchOff}
                  onCheckedChange={setSwitchOff}
                  aria-label="Inactive switch"
                />
                <span className="text-xs leading-4 text-text-muted">Off</span>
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
                <TabsList variant="pills">
                  <TabsTrigger value="information">
                    <AddressBook size={16} weight="bold" />
                    Information
                  </TabsTrigger>
                  <TabsTrigger value="colors">
                    <PaintBrush size={16} weight="bold" />
                    Colors
                  </TabsTrigger>
                  <TabsTrigger value="upload">
                    <ImageIcon size={16} weight="bold" />
                    Upload
                  </TabsTrigger>
                  <TabsTrigger value="qr">
                    <QrCode size={16} weight="bold" />
                    QR code
                  </TabsTrigger>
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
                <SketchLogo size={16} weight="regular" />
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
                  <Question size={16} weight="regular" />
                </TooltipTrigger>
                <TooltipContent>
                  Edit your card details and toggle optional fields
                </TooltipContent>
              </Tooltip>
            </div>
          </Panel>
        </div>
      </div>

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
            Panel (subtle) &amp; Info Note
          </span>
          <div className="flex items-center gap-2 text-xs leading-4 tracking-[-0.2px] text-text-muted">
            <Info size={16} weight="bold" className="shrink-0" />
            <span>
              Card size measures accurately to industry standard (2.12in by
              3.16in)
            </span>
          </div>
        </Panel>
      </div>
    </div>
  );
}
