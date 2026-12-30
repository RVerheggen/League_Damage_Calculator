"use client";

import type { ReactNode } from "react";
import { TooltipContent } from "@/components/ui/tooltip";
import { whole } from "@/src/domain/format";
import type { ItemDefinition } from "@/src/domain/model";
import { coverageLabel } from "./coverage";

type TooltipSide = "top" | "right" | "bottom" | "left";

const structuredStatLabels: Array<[keyof ItemDefinition["stats"], string, string]> = [
  ["health", "Health", ""],
  ["mana", "Mana", ""],
  ["attackDamage", "Attack Damage", ""],
  ["abilityPower", "Ability Power", ""],
  ["armor", "Armor", ""],
  ["magicResist", "Magic Resist", ""],
  ["attackSpeedPercent", "Attack Speed", "%"],
  ["critChancePercent", "Critical Strike", "%"],
  ["moveSpeedPercent", "Move Speed", "%"],
  ["lethality", "Lethality", ""],
  ["flatMagicPen", "Magic Penetration", ""],
  ["percentMagicPen", "Magic Penetration", "%"],
  ["percentArmorPen", "Armor Penetration", "%"],
  ["critDamagePercent", "Critical Strike Damage", "%"],
  ["abilityHaste", "Ability Haste", ""],
  ["adaptiveForce", "Adaptive Force", ""],
  ["healShieldPowerPercent", "Heal and Shield Power", "%"],
  ["manaRegenPercent", "Base Mana Regen", "%"],
];

function fallbackStats(item: ItemDefinition) {
  return structuredStatLabels
    .filter(([key]) => item.stats[key])
    .map(([key, label, suffix]) => `${item.stats[key]}${suffix} ${label}`);
}

export function ItemDetailsTooltipContent({
  item,
  side = "top",
  action,
}: {
  item: ItemDefinition;
  side?: TooltipSide;
  /** Shown below the details, for people who cannot click the item itself. */
  action?: ReactNode;
}) {
  const stats = item.statsText?.length ? item.statsText : fallbackStats(item);
  const effectText = item.effectText === undefined ? item.description : item.effectText.trim();

  return (
    <TooltipContent
      side={side}
      sideOffset={10}
      className="grid w-[22rem] max-w-[calc(100vw-2rem)] items-stretch gap-0 max-h-[min(var(--available-height),70dvh)] overflow-y-auto overscroll-contain rounded-xl border border-border/90 bg-popover p-0 text-popover-foreground shadow-lg shadow-black/40"
      arrowClassName="bg-popover fill-popover"
    >
      <div className="flex min-w-0 items-center gap-3 border-b border-border/70 bg-background/35 p-3">
        <span className="size-12 shrink-0 overflow-hidden border border-primary/30 bg-muted p-0.5">
          <img src={item.icon} alt="" className="size-full object-cover" />
        </span>
        <span className="min-w-0 flex-1 text-left">
          <strong className="block truncate text-sm text-foreground">{item.name}</strong>
          <span className="mt-1 block text-xs text-muted-foreground">
            {whole(item.price)} Gold
          </span>
        </span>
        <span className="rounded-full border border-primary/25 bg-primary/8 px-2 py-1 text-xs text-primary">
          {coverageLabel[item.classification]}
        </span>
      </div>

      <div className="space-y-3 p-3 text-left">
        <section>
          <h4 className="mb-2 text-xs text-muted-foreground">Stats</h4>
          {stats.length ? (
            <div className="grid grid-cols-2 gap-1.5">
              {stats.map((stat) => (
                <span key={stat} className="rounded-md bg-background/50 px-2 py-1.5 text-xs text-foreground">
                  {stat}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">This item gives no stats.</p>
          )}
        </section>

        <section className="border-t border-border/70 pt-3">
          <h4 className="mb-1.5 text-xs text-muted-foreground">Passives And Actives</h4>
          <p className="text-xs leading-5 text-muted-foreground [overflow-wrap:anywhere]">
            {effectText || "No active or passive text in the patch data."}
          </p>
        </section>

        <p className="border-t border-border/70 pt-2 text-xs leading-4 text-muted-foreground">
          {item.coverageNote}
        </p>
        {action && <div className="sticky bottom-0 -mx-3 -mb-3 border-t border-border/70 bg-popover p-3">{action}</div>}
      </div>
    </TooltipContent>
  );
}
