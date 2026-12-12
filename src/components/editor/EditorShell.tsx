"use client";

import { useEffect, useRef } from "react";
import {
  AddressBook,
  ArrowsCounterClockwise,
  CloudSlash,
  Image as ImageIcon,
  PaintBrush,
  PenNib,
  QrCode,
  Question,
} from "@phosphor-icons/react";
import { ScaledCard } from "@/components/card/CardRenderer";
import { ColorsTab } from "@/components/editor/ColorsTab";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { EditorTopBar } from "@/components/editor/EditorTopBar";
import { InformationTab } from "@/components/editor/InformationTab";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FlipCard } from "@/components/ui/flip-card";
import { MagneticCard } from "@/components/ui/magnetic-card";
import { Panel } from "@/components/ui/panel";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsPanels,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useDesignStore } from "@/store/design-store";
import { DEFAULT_TEMPLATE_ID, getTemplate, templates } from "@/templates";

export function EditorShell() {
  const formScrollRef = useRef<HTMLDivElement>(null);
  const templateId = useDesignStore((state) => state.templateId);
  const design = useDesignStore((state) => state.design);
  const activeSide = useDesignStore((state) => state.activeSide);
  const setActiveSide = useDesignStore((state) => state.setActiveSide);
  const setTemplate = useDesignStore((state) => state.setTemplate);
  const hydrate = useDesignStore((state) => state.hydrate);

  const template =
    getTemplate(templateId) ?? getTemplate(DEFAULT_TEMPLATE_ID) ?? templates[0];

  useEffect(() => {
    if (
      process.env.NODE_ENV === "development" &&
      typeof window !== "undefined"
    ) {
      const requestedTemplate = new URLSearchParams(window.location.search).get(
        "template"
      );
      if (requestedTemplate && getTemplate(requestedTemplate)) {
        setTemplate(requestedTemplate);
      }
    }
    void hydrate();
  }, [hydrate, setTemplate]);

  return (
    <div className="flex h-screen w-full gap-[var(--region-gap)] overflow-hidden bg-canvas p-[var(--region-gap)]">
      <EditorSidebar />

      <div className="flex h-full min-w-0 flex-1 flex-col gap-[var(--topbar-gap)] overflow-hidden rounded-xl bg-surface-subtle px-2 pt-4 pb-2">
        <EditorTopBar />

        <div className="flex min-h-0 flex-1 gap-[var(--region-gap)]">
          <Panel
            variant="surface"
            data-testid="editor-edit-panel"
            className="flex h-full w-[var(--edit-panel-width)] shrink-0 flex-col justify-between overflow-hidden px-0 py-[var(--panel-padding)]"
          >
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div className="flex shrink-0 items-center justify-between pl-[var(--panel-padding)] pr-[calc(var(--panel-padding)+var(--edit-panel-scrollbar-width))]">
                <div className="flex items-center gap-2">
                  <Badge variant="accent-soft">
                    <PenNib size={14} weight="fill" aria-hidden="true" />
                  </Badge>
                  <h1 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
                    Edit card
                  </h1>
                </div>
                <Question
                  data-testid="editor-help-icon"
                  size={16}
                  weight="bold"
                  className="text-text-muted"
                  aria-hidden="true"
                />
              </div>

              <Tabs
                defaultValue="information"
                className="flex min-h-0 flex-1 flex-col gap-4"
              >
                <div className="shrink-0 pl-[var(--panel-padding)] pr-[calc(var(--panel-padding)+var(--edit-panel-scrollbar-width))]">
                  <div
                    data-testid="editor-tabs-row"
                    className="w-[var(--edit-panel-content-width)]"
                  >
                    <TabsList
                      variant="pills"
                      iconOnActiveOnly
                      data-testid="editor-panel-tabs"
                    >
                      <TabsTrigger
                        value="information"
                        icon={
                          <AddressBook size={16} weight="bold" aria-hidden="true" />
                        }
                        label="Information"
                      />
                      <TabsTrigger
                        value="colors"
                        icon={
                          <PaintBrush size={16} weight="bold" aria-hidden="true" />
                        }
                        label="Colors"
                      />
                      <TabsTrigger
                        value="upload"
                        icon={
                          <ImageIcon size={16} weight="bold" aria-hidden="true" />
                        }
                        label="Upload"
                      />
                      <TabsTrigger
                        value="qr"
                        icon={<QrCode size={16} weight="bold" aria-hidden="true" />}
                        label="QR code"
                      />
                    </TabsList>
                  </div>
                </div>

                <div
                  ref={formScrollRef}
                  data-testid="editor-form-scroll"
                  className="thin-scrollbar -my-1 min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto py-1"
                >
                  <TabsPanels
                    scrollContainerRef={formScrollRef}
                    className="px-[var(--panel-padding)]"
                  >
                    <TabsContent value="information">
                      <div className="w-full max-w-[var(--edit-panel-content-width)]">
                        <InformationTab template={template} />
                      </div>
                    </TabsContent>

                    <TabsContent value="colors">
                      <div className="w-full max-w-[var(--edit-panel-content-width)]">
                        <ColorsTab template={template} />
                      </div>
                    </TabsContent>

                    <TabsContent value="upload">
                      <div className="w-full max-w-[var(--edit-panel-content-width)]">
                        <p className="py-6 text-sm text-text-muted">Coming soon</p>
                      </div>
                    </TabsContent>

                    <TabsContent value="qr">
                      <div className="w-full max-w-[var(--edit-panel-content-width)]">
                        <p className="py-6 text-sm text-text-muted">Coming soon</p>
                      </div>
                    </TabsContent>
                  </TabsPanels>
                </div>
              </Tabs>
            </div>

            <div className="shrink-0 pt-4 pl-[var(--panel-padding)] pr-[calc(var(--panel-padding)+var(--edit-panel-scrollbar-width))]">
              <Button
                data-testid="editor-save-btn"
                variant="primary"
                disabled
                type="button"
                leftIcon={<CloudSlash size={16} weight="bold" aria-hidden="true" />}
                className="w-full"
              >
                Save and continue
              </Button>
            </div>
          </Panel>

          <Panel
            variant="surface"
            data-testid="editor-preview-panel"
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-between overflow-hidden"
          >
            <div className="flex w-full items-start justify-between">
              <div data-testid="editor-side-tabs">
                <Tabs
                  value={activeSide}
                  onValueChange={(value) => {
                    if (value === "front" || value === "back") {
                      setActiveSide(value);
                    }
                  }}
                >
                  <TabsList variant="segmented">
                    <TabsTrigger value="front">Front</TabsTrigger>
                    <TabsTrigger value="back">Back</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <Button
                data-testid="editor-download-btn"
                variant="dropdown"
                type="button"
              >
                Download
              </Button>
            </div>

            <div
              data-testid="editor-card-stage"
              className="w-full"
              style={{ maxWidth: template.size.width }}
            >
              <MagneticCard
                data-testid="editor-magnetic-card"
                restShadow="none"
              >
                <FlipCard
                  data-testid="editor-flip-card"
                  side={activeSide}
                  shadow="none"
                  elevateOnFlip
                  front={
                    <ScaledCard
                      template={template}
                      design={design}
                      side="front"
                    />
                  }
                  back={
                    <ScaledCard
                      template={template}
                      design={design}
                      side="back"
                    />
                  }
                />
              </MagneticCard>
            </div>

            <Button
              variant="secondary"
              type="button"
              leftIcon={
                <ArrowsCounterClockwise
                  size={16}
                  weight="bold"
                  aria-hidden="true"
                />
              }
            >
              Change card
            </Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}
