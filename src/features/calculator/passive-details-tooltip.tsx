"use client";

import { TooltipContent } from "@/components/ui/tooltip";
import type { PassiveDefinition } from "@/src/domain/model";
import { coverageLabel } from "./coverage";

export function PassiveDetailsTooltipContent({ passive }: { passive: PassiveDefinition }) {
  return (
    <TooltipContent side="top" sideOffset={10} className="grid w-[23rem] max-w-[calc(100vw-2rem)] gap-0 max-h-[min(var(--available-height),70dvh)] overflow-y-auto overscroll-contain rounded-xl border border-border/90 bg-popover p-0 text-popover-foreground shadow-lg shadow-black/40">
      <div className="flex items-center gap-3 border-b border-border/70 bg-background/35 p-3">
        <span className="relative size-12 shrink-0 overflow-hidden border border-primary/30 bg-muted p-0.5"><img src={passive.icon} alt="" className="size-full object-cover" /><span className="absolute bottom-0 right-0 grid size-4 place-items-center bg-background/90 text-xs font-bold text-primary">P</span></span>
        <span className="min-w-0 flex-1"><strong className="block truncate text-sm text-foreground">{passive.name}</strong><span className="mt-1 block text-xs text-muted-foreground">Champion Passive</span></span>
        <span className="rounded-full border border-primary/25 bg-primary/8 px-2 py-1 text-xs text-primary">{coverageLabel[passive.classification]}</span>
      </div>
      <div className="space-y-3 p-3 text-left">
        <p className="text-xs leading-5 text-muted-foreground">{passive.description}</p>
        <section className="border-t border-border/70 pt-3">
          <h4 className="mb-2 text-xs text-muted-foreground">What it does</h4>
          <div className="space-y-2">{passive.review.components.map((component) => (
            <div key={component.id} className="rounded-md bg-background/50 p-2">
              <div className="flex items-center justify-between gap-2"><strong className="text-xs text-foreground">{component.label}</strong><span className="text-xs text-primary">{coverageLabel[component.coverage]}</span></div>
              <p className="mt-1 text-xs leading-4 text-muted-foreground">{component.description}</p>
            </div>
          ))}</div>
        </section>
        <p className="border-t border-border/70 pt-2 text-xs leading-4 text-muted-foreground">{passive.coverageNote}</p>
      </div>
    </TooltipContent>
  );
}
