import Link from "next/link";
import { CardRenderer, ScaledCard } from "@/components/card/CardRenderer";
import { resolveCard } from "@/lib/resolve-card";
import type { CardDesign } from "@/lib/template-schema";
import { moverr01Template } from "@/templates/moverr-01";

const EMPTY_DESIGN: CardDesign = {
  templateId: moverr01Template.id,
  text: {},
  colors: {},
  visibility: {},
  assets: {},
};

export default function Home() {
  const resolved = resolveCard(moverr01Template, EMPTY_DESIGN);

  return (
    <main className="min-h-screen bg-neutral-100 px-8 py-10 text-neutral-900">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-10">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Cardis</h1>
            <p className="text-sm text-neutral-600">
              {resolved.name} ({resolved.size.width} × {resolved.size.height})
            </p>
          </div>
          <Link
            href="/editor"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm leading-5 font-medium tracking-[-0.2px] text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open Editor
          </Link>
        </header>

        <section className="flex flex-col gap-4">
          <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-500">
            Native Size (595 × 340)
          </h2>
          <div className="flex flex-wrap gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-neutral-500">Front</span>
              <CardRenderer
                template={resolved}
                design={EMPTY_DESIGN}
                side="front"
                variant="native"
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-neutral-500">Back</span>
              <CardRenderer
                template={resolved}
                design={EMPTY_DESIGN}
                side="back"
                variant="native"
              />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-500">
            Scaled Preview (320px width)
          </h2>
          <div className="flex flex-wrap gap-8">
            <div className="flex w-[320px] flex-col gap-2">
              <span className="text-xs font-medium text-neutral-500">
                Front (Scaled)
              </span>
              <ScaledCard
                template={resolved}
                design={EMPTY_DESIGN}
                side="front"
              />
            </div>
            <div className="flex w-[320px] flex-col gap-2">
              <span className="text-xs font-medium text-neutral-500">
                Back (Scaled)
              </span>
              <ScaledCard
                template={resolved}
                design={EMPTY_DESIGN}
                side="back"
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
