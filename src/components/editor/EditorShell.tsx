"use client";

import { useEffect } from "react";
import {
  AddressBook,
  ArrowsCounterClockwise,
  CloudSlash,
  Image as ImageIcon,
  Info,
  PaintBrush,
  PenNib,
  QrCode,
  Question,
} from "@phosphor-icons/react";
import { ScaledCard } from "@/components/card/CardRenderer";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { EditorTopBar } from "@/components/editor/EditorTopBar";
import { InformationTab } from "@/components/editor/InformationTab";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDesignStore } from "@/store/design-store";
import { DEFAULT_TEMPLATE_ID, getTemplate, templates } from "@/templates";

export function EditorShell() {
  const templateId = useDesignStore((state) => state.templateId);
  const design = useDesignStore((state) => state.design);
  const activeSide = useDesignStore((state) => state.activeSide);
  const setActiveSide = useDesignStore((state) => state.setActiveSide);
  const hydrate = useDesignStore((state) => state.hydrate);

  const template =
    getTemplate(templateId) ?? getTemplate(DEFAULT_TEMPLATE_ID) ?? templates[0];

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <div className="flex h-screen w-full gap-[var(--region-gap)] overflow-hidden bg-canvas p-[var(--region-gap)]">
      <EditorSidebar />

      <div className="flex h-full min-w-0 flex-1 flex-col gap-[var(--topbar-gap)] overflow-hidden rounded-xl bg-surface-subtle px-2 pt-4 pb-2">
        <EditorTopBar />

        <div className="flex min-h-0 flex-1 gap-[var(--region-gap)]">
          <Panel
            variant="surface"
            data-testid="editor-edit-panel"
            className="flex h-full w-[var(--edit-panel-width)] shrink-0 flex-col justify-between overflow-hidden"
          >
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div className="flex shrink-0 items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="accent-soft">
                    <PenNib size={14} weight="fill" aria-hidden="true" />
                  </Badge>
                  <h1 className="text-sm leading-5 font-medium tracking-[-0.2px] text-text">
                    Edit card
                  </h1>
                </div>
                <Question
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
                <div className="w-full shrink-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <TabsList variant="pills">
                    <TabsTrigger value="information">
                      <AddressBook size={16} weight="bold" aria-hidden="true" />
                      <span>Information</span>
                    </TabsTrigger>
                    <TabsTrigger value="colors">
                      <PaintBrush size={16} weight="bold" aria-hidden="true" />
                      <span>Colors</span>
                    </TabsTrigger>
                    <TabsTrigger value="upload">
                      <ImageIcon size={16} weight="bold" aria-hidden="true" />
                      <span>Upload</span>
                    </TabsTrigger>
                    <TabsTrigger value="qr">
                      <QrCode size={16} weight="bold" aria-hidden="true" />
                      <span>QR code</span>
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent
                  value="information"
                  className="-mx-1 -my-1 min-h-0 flex-1 overflow-y-auto px-1 py-1"
                >
                  <InformationTab template={template} />
                </TabsContent>

                <TabsContent
                  value="colors"
                  className="min-h-0 flex-1 overflow-y-auto"
                >
                  <p className="py-6 text-sm text-text-muted">Coming soon</p>
                </TabsContent>

                <TabsContent
                  value="upload"
                  className="min-h-0 flex-1 overflow-y-auto"
                >
                  <p className="py-6 text-sm text-text-muted">Coming soon</p>
                </TabsContent>

                <TabsContent
                  value="qr"
                  className="min-h-0 flex-1 overflow-y-auto"
                >
                  <p className="py-6 text-sm text-text-muted">Coming soon</p>
                </TabsContent>
              </Tabs>
            </div>

            <div className="shrink-0 pt-4">
              <Button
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
              className="w-full"
              style={{ maxWidth: template.size.width }}
            >
              <ScaledCard
                template={template}
                design={design}
                side={activeSide}
              />
            </div>

            <div className="flex flex-col items-center gap-10">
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

              <div className="flex flex-col items-center gap-2 text-center text-xs leading-4 tracking-[-0.2px] text-text-muted">
                <Info size={16} weight="bold" aria-hidden="true" />
                <span>
                  Card size measures accurately to industry standard (3.5in by
                  2in)
                </span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
