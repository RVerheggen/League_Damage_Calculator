"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowUturnLeftIcon, ChevronRightIcon, PlusIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type {
  ChampionDefinition,
  CombatantConfig,
  ItemDefinition,
  ResolvedStats,
  RuneDefinition,
  RuneStyleDefinition,
  StatOverrides,
} from "@/src/domain/model";
import type { ChampionSummary } from "./use-game-data";
import { decimal, whole } from "@/src/domain/format";
import { buildProblems, canOwnBoth } from "@/src/domain/item-limits";
import { ranksForLevel, skillOrder, spentPoints } from "@/src/domain/scenario";
import { clientIcon } from "./client-icons";
import { coverageLabel } from "./coverage";
import { AbilityDetailsTooltipContent } from "./ability-details-tooltip";
import { DetailsTooltip } from "./details-tooltip";
import { PassiveDetailsTooltipContent } from "./passive-details-tooltip";
import { PickerDialog } from "./picker-dialog";
import { ItemDetailsTooltipContent } from "./item-details-tooltip";
import { RunePageDialog } from "./rune-page-dialog";

const overrideFields: Array<{ key: keyof StatOverrides; label: string; min?: number; max?: number }> = [
  { key: "maxHealth", label: "Max Health", min: 1 },
  { key: "attackDamage", label: "Total AD", min: 0 },
  { key: "abilityPower", label: "AP", min: 0 },
  { key: "armor", label: "Armor", min: -999 },
  { key: "magicResist", label: "Magic Resist", min: -999 },
  { key: "lethality", label: "Lethality", min: 0 },
  { key: "percentArmorPen", label: "Armor Pen %", min: 0, max: 100 },
  { key: "flatMagicPen", label: "Flat Magic Pen", min: 0 },
  { key: "percentMagicPen", label: "Magic Pen %", min: 0, max: 100 },
  { key: "critChance", label: "Crit Chance %", min: 0, max: 100 },
];

const statNames: Record<string, string> = { Health: "Health", AD: "Attack damage", AP: "Ability power", AS: "Attacks per second", Armor: "Armor", MR: "Magic resist" };

/** Attack speed within the limits of the game, the way attacks in a combo use it. */
const attacksPerSecond = (stats: ResolvedStats) => stats.attackSpeed === undefined ? undefined : Math.min(stats.attackSpeedCap ?? Number.POSITIVE_INFINITY, stats.attackSpeed);

const itemFilters: Array<[string, (stats: ItemDefinition["stats"]) => boolean]> = [
  ["AD", (stats) => stats.attackDamage > 0],
  ["AP", (stats) => stats.abilityPower > 0],
  ["Attack speed", (stats) => stats.attackSpeedPercent > 0],
  ["Crit", (stats) => stats.critChancePercent > 0],
  ["Penetration", (stats) => stats.lethality + stats.percentArmorPen + stats.flatMagicPen + stats.percentMagicPen > 0],
  ["Haste", (stats) => (stats.abilityHaste ?? 0) > 0],
  ["Health", (stats) => stats.health > 0],
  ["Armor", (stats) => stats.armor > 0],
  ["MR", (stats) => stats.magicResist > 0],
];

export function CombatantPanel({
  side,
  config,
  champion,
  champions,
  items,
  runes,
  runeStyles,
  stats,
  patch,
  onChange,
}: {
  side: "attacker" | "target";
  config: CombatantConfig;
  champion: ChampionDefinition | null;
  champions: ChampionSummary[];
  items: ItemDefinition[];
  runes: RuneDefinition[];
  runeStyles: RuneStyleDefinition[];
  stats: ResolvedStats | null;
  patch: string;
  onChange: (next: CombatantConfig) => void;
}) {
  const [picker, setPicker] = useState<"champion" | "item" | "rune" | null>(null);
  // Stays the same while the picker closes, so its list does not change on the way out.
  const [pickerList, setPickerList] = useState<"champion" | "item">("champion");
  const openPicker = (list: "champion" | "item") => { setPickerList(list); setPicker(list); };
  const [itemSlot, setItemSlot] = useState(0);
  const chooseItem = (slot: number) => { setItemSlot(slot); openPicker("item"); };
  // Low levels make ranks equal, so the order is kept for when the level goes up again.
  const skillPriority = useRef<readonly string[]>(["Q", "W", "E"]);
  const itemSlots = useMemo(() => Array.from({ length: 6 }, (_, index) => items.find((item) => item.id === config.itemIds[index])), [config.itemIds, items]);
  const selectedItems = useMemo(() => itemSlots.filter(Boolean) as ItemDefinition[], [itemSlots]);
  const runeIndex = useMemo(() => new Map(runes.map((rune) => [rune.id, rune])), [runes]);
  const treeRuneIds = useMemo(() => config.runeIds.filter((id) => (runeIndex.get(id)?.styleId ?? 1) > 0), [config.runeIds, runeIndex]);
  const legacyShardIds = useMemo(() => config.runeIds.filter((id) => runeIndex.get(id)?.styleId === 0), [config.runeIds, runeIndex]);
  const selectedShardIds = config.shardIds ?? legacyShardIds;
  const selectedRunes = useMemo(
    () => [...treeRuneIds, ...selectedShardIds.filter((id): id is number => typeof id === "number")].map((id) => runeIndex.get(id)).filter(Boolean) as RuneDefinition[],
    [treeRuneIds, selectedShardIds, runeIndex],
  );
  const inputDefinitions = useMemo(() => [...new Map([
    ...(champion?.inputs ?? []),
    ...selectedItems.flatMap((item) => item.inputs ?? []),
    ...selectedRunes.flatMap((rune) => rune.inputs ?? []),
  ].map((input) => [input.id, input])).values()].filter((input) => !input.side || (input.side === "attacker") === (side === "attacker")), [champion, selectedItems, selectedRunes, side]);

  const setOverride = (key: keyof StatOverrides, raw: string) => {
    const overrides = { ...config.overrides };
    if (raw === "") delete overrides[key];
    else overrides[key] = Number(raw);
    onChange({ ...config, overrides });
  };

  /** The item in another slot that the game does not allow together with this one. */
  const clashWith = (item: ItemDefinition) => itemSlots.find((other, slot) => other && slot !== itemSlot && !canOwnBoth(item, other))?.name;

  const pickerEntities = pickerList === "champion"
    ? [...champions]
      .sort((left, right) => left.name.localeCompare(right.name, "en", { sensitivity: "base" }))
      .map((entry) => ({ id: entry.id, name: entry.name, icon: entry.icon, subtitle: entry.title, badge: entry.roles[0], categories: entry.roles }))
    : items.map((item) => ({ id: item.id, name: item.name, icon: item.icon, subtitle: `${whole(item.price)} Gold`, conflict: clashWith(item), shelf: item.shelf, filters: itemFilters.filter(([, has]) => has(item.stats)).map(([label]) => label), badge: coverageLabel[item.classification], item }));

  const points = spentPoints(config.abilityRanks);
  const setLevel = (level: number) => {
    if (level === config.level) return;
    skillPriority.current = skillOrder(config.abilityRanks, skillPriority.current);
    onChange({ ...config, level, abilityRanks: ranksForLevel(level, config.abilityRanks, skillPriority.current) });
  };

  const handlePick = (id: number) => {
    if (picker === "champion") {
      onChange({ ...config, championId: id, currentHealth: null });
      setPicker(null);
    } else if (picker === "item") {
      const next = [...config.itemIds];
      next[itemSlot] = id;
      onChange({ ...config, itemIds: next.slice(0, 6) });
      setPicker(null);
    }
  };

  return (
    <section className="panel" aria-label={side === "attacker" ? "Attacker" : "Target"}>
      <div className="space-y-4 border-b border-border p-4">
        <button className="group flex w-full items-center gap-3 rounded-md text-left outline-offset-4 outline-ring focus-visible:outline-2" onClick={() => openPicker("champion")}>
          <div className="champion-frame size-16">
            {champion && <img src={champion.icon} alt="" className="size-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="panel-title truncate">{champion?.name ?? "Loading"}</h2>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">{side === "attacker" ? "Attacker" : "Target"}{champion ? `, ${champion.roles.join(" and ")}` : ""}</p>
          </div>
          <ChevronRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </button>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${side}-level`} className="text-muted-foreground">Level</label>
            <Input
              id={`${side}-level`}
              type="number"
              min={1}
              max={18}
              value={config.level}
              onChange={(event) => setLevel(Math.max(1, Math.min(18, Number(event.target.value) || 1)))}
              className="h-7 w-16 "
            />
          </div>
          <Slider value={[config.level]} min={1} max={18} step={1} onValueChange={(value) => setLevel(Array.isArray(value) ? value[0] : value)} />
        </div>
      </div>
      <div className="space-y-5 p-4">
        <div className="grid grid-cols-3 gap-x-2 gap-y-3">
          {([
            ["Health", stats?.maxHealth, "health"],
            ["AD", stats?.attackDamage, "attackDamage"],
            ["AP", stats?.abilityPower, "abilityPower"],
            ["AS", stats && attacksPerSecond(stats), "attackSpeed"],
            ["Armor", stats?.armor, "armor"],
            ["MR", stats?.magicResist, "magicResist"],
          ] as const).map(([label, value, icon]) => (
            <div className="stat-cell" key={label} title={statNames[label]}>
              <span><img src={clientIcon(patch, icon)} alt="" /><abbr className="no-underline" title={statNames[label]}>{label}</abbr></span>
              <strong>{typeof value === "number" ? (icon === "attackSpeed" ? decimal(value) : whole(value)) : "..."}</strong>
            </div>
          ))}
        </div>

        {champion && (
          <div>
            <h3 className="mb-2 text-sm text-muted-foreground">Ability ranks</h3>
            {champion.passive && (
              <DetailsTooltip type="button" className="mb-2 flex w-full items-center gap-2.5 rounded-md p-1 text-left text-sm hover:bg-muted" aria-label={`View ${champion.passive.name} Details`} content={<PassiveDetailsTooltipContent passive={champion.passive} />}>
                  <img src={champion.passive.icon} alt="" className="size-9 rounded-md" />
                  <span className="min-w-0 flex-1"><strong className="block truncate font-medium text-foreground">{champion.passive.name}</strong><span className="text-muted-foreground">Passive, {({ modeled: "included", partial: "partly included", unsupported: "not included yet", "out-of-scope": "does not affect damage" } as Record<string, string>)[champion.passive.classification]}</span></span>
              </DetailsTooltip>
            )}
            <div className="grid grid-cols-4 gap-2">
              {champion.spells.slice(0, 4).map((spell) => (
                <div key={spell.key} className="ability-rank-control">
                  <DetailsTooltip
                    type="button"
                    className="ability-rank-icon cursor-help transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    aria-label={`View ${spell.name} Details`}
                    content={<AbilityDetailsTooltipContent spell={spell} rank={config.abilityRanks[spell.key] ?? 0} />}
                  >
                    <img src={spell.icon} alt="" />
                    <span>{spell.key}</span>
                  </DetailsTooltip>
                  <Input
                    id={`${side}-${spell.key}-rank`}
                    aria-label={`${spell.name} Rank`}
                    type="number"
                    min={0}
                    max={spell.key === "R" ? 3 : 5}
                    value={config.abilityRanks[spell.key] ?? 0}
                    onChange={(event) => onChange({ ...config, abilityRanks: { ...config.abilityRanks, [spell.key]: Math.max(0, Math.min(spell.key === "R" ? 3 : 5, Math.floor(Number(event.target.value) || 0))) } })}
                    className="ability-rank-input h-8 px-0 text-center leading-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                </div>
              ))}
            </div>
            {points > config.level && <p className="mt-2 text-sm text-warning">{points} skill points used, level {config.level} gives {config.level}.</p>}
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground"><h3 className="text-sm">Items</h3><span className="text-sm">{selectedItems.length} of 6</span></div>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 6 }).map((_, index) => {
              const item = itemSlots[index];
              return (
                <div key={index} className="group/item relative min-w-0">
                  {item ? (
                    <DetailsTooltip
                      type="button"
                      className="item-slot relative w-full overflow-hidden"
                      onClick={() => chooseItem(index)}
                      tapOpensOnly
                      aria-label={`Replace ${item.name}`}
                      content={({ byTouch, close }) => <ItemDetailsTooltipContent item={item} action={byTouch && <Button variant="outline" className="w-full" onClick={() => { close(); chooseItem(index); }}>Choose another item</Button>} />}
                    >
                      <img src={item.icon} alt="" className="size-full object-cover" />
                    </DetailsTooltip>
                  ) : (
                    <Tooltip>
                      <TooltipTrigger className="item-slot relative w-full overflow-hidden" onClick={() => chooseItem(index)} aria-label={`Add Item ${index + 1}`}><PlusIcon className="size-4" /></TooltipTrigger>
                      <TooltipContent>Add Item</TooltipContent>
                    </Tooltip>
                  )}
                  {item && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      title={`Remove ${item.name}`}
                      onClick={() => {
                        const next = [...config.itemIds];
                        next.splice(index, 1);
                        onChange({ ...config, itemIds: next });
                      }}
                      className="absolute -right-1.5 -top-1.5 z-10 grid size-5 place-items-center after:absolute after:-inset-2 max-xl:size-6 rounded-full border border-border bg-background text-muted-foreground shadow-md transition-colors hover:border-destructive/60 hover:bg-destructive hover:text-white focus-visible:border-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/35"
                    >
                      <XMarkIcon className="size-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {buildProblems(selectedItems).map((problem) => <p key={problem} className="mt-2 text-sm text-warning">{problem} All of them count here.</p>)}
          {selectedItems.length > 0 && (
            <div className="mt-2 flex justify-end"><Button variant="ghost" size="xs" onClick={() => onChange({ ...config, itemIds: [] })}><ArrowUturnLeftIcon /> Clear Build</Button></div>
          )}
          {inputDefinitions.map((definition) => (
            <div key={definition.id} className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
              <span>
                <strong className="block text-foreground">{definition.label}</strong>
                <span className="text-muted-foreground">{definition.description}</span>
              </span>
              {definition.type === "boolean" ? (
                <Switch
                  size="sm"
                  aria-label={definition.label}
                  checked={Boolean(config.inputs[definition.id] ?? definition.defaultValue)}
                  onCheckedChange={(value) => onChange({ ...config, inputs: { ...config.inputs, [definition.id]: value } })}
                />
              ) : (
                <Input
                  aria-label={definition.label}
                  type="number"
                  min={definition.min}
                  max={definition.max}
                  step={definition.step}
                  value={Number(config.inputs[definition.id] ?? definition.defaultValue)}
                  onChange={(event) => onChange({ ...config, inputs: { ...config.inputs, [definition.id]: Math.max(definition.min ?? -Infinity, Math.min(definition.max ?? Infinity, Number(event.target.value) || 0)) } })}
                  className="h-7 w-20"
                />
              )}
            </div>
          ))}
        </div>

        <div>
          <Button variant="outline" className="w-full justify-between " onClick={() => setPicker("rune")}>
            <span className="flex items-center gap-2"><img src={clientIcon(patch, "runes")} alt="" className="size-5" /> Runes and shards</span>
            <Badge variant="secondary">{selectedRunes.length}</Badge>
          </Button>
          {selectedRunes.length > 0 && (
            <ScrollArea className="mt-2 max-h-24">
              <div className="flex flex-wrap gap-1.5">
                {selectedRunes.map((rune, selectionIndex) => (
                  <button
                    key={`${rune.id}-${selectionIndex}`}
                    onClick={() => {
                      if (selectionIndex < treeRuneIds.length) {
                        onChange({ ...config, runeIds: treeRuneIds.filter((id) => id !== rune.id), shardIds: selectedShardIds });
                      } else {
                        const shardIds = [...selectedShardIds];
                        shardIds[selectionIndex - treeRuneIds.length] = null;
                        onChange({ ...config, runeIds: treeRuneIds, shardIds });
                      }
                    }}
                    className="flex items-center gap-1.5 rounded-md border border-border bg-background/30 px-2 py-1 text-xs"
                  >
                    <img src={rune.icon} alt="" className="size-4" />{rune.name}<XMarkIcon className="size-4 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <Accordion>
          <AccordionItem value="advanced" className="border-t border-border">
            <AccordionTrigger className="text-sm text-muted-foreground">Set stats yourself</AccordionTrigger>
            <AccordionContent className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1 text-xs text-muted-foreground">
                  <label htmlFor={`${side}-current-health`}>Current Health</label>
                  <Input id={`${side}-current-health`} type="number" min={0} value={config.currentHealth ?? ""} placeholder="Full" onChange={(event) => onChange({ ...config, currentHealth: event.target.value === "" ? null : Number(event.target.value) })} />
                </div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <label htmlFor={`${side}-starting-shield`}>Starting Shield</label>
                  <Input id={`${side}-starting-shield`} type="number" min={0} value={config.startingShield} onChange={(event) => onChange({ ...config, startingShield: Number(event.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {overrideFields.map((field) => (
                  <label key={field.key} className="space-y-1 text-xs text-muted-foreground">
                    {field.label}
                    <Input type="number" min={field.min} max={field.max} value={config.overrides[field.key] ?? ""} placeholder="Auto" onChange={(event) => setOverride(field.key, event.target.value)} />
                  </label>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => onChange({ ...config, overrides: {} })}><ArrowUturnLeftIcon /> Clear these stats</Button>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <PickerDialog
        open={picker === "champion" || picker === "item"}
        onOpenChange={(open) => { if (!open) setPicker(null); }}
        title={pickerList === "champion" ? "Choose Champion" : "Choose Item"}
        description="Type a name to search."
        entities={pickerEntities}
        filters={pickerList === "item" ? itemFilters.map(([label]) => label) : undefined}
        onSelect={handlePick}
      />
      <RunePageDialog
        icon={clientIcon(patch, "runes")}
        open={picker === "rune"}
        onOpenChange={(open) => { if (!open) setPicker(null); }}
        runes={runes}
        styles={runeStyles}
        selectedIds={treeRuneIds}
        selectedShardIds={selectedShardIds}
        onSelectedIdsChange={(runeIds) => onChange({ ...config, runeIds, shardIds: selectedShardIds })}
        onSelectedShardIdsChange={(shardIds) => onChange({ ...config, runeIds: treeRuneIds, shardIds })}
      />
    </section>
  );
}
