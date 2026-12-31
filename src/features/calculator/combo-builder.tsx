"use client";

import { useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, ClockIcon, PlusIcon, SparklesIcon, Square2StackIcon, TrashIcon } from "@heroicons/react/16/solid";
import { Badge } from "@/components/ui/badge";
import { DragHandleIcon } from "./drag-handle-icon";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { decimal, whole } from "@/src/domain/format";
import type { ActionDefinition, ActionParameterDefinition, ChampionDefinition, ComboAction, SimulationResult, SummonerSpellDefinition } from "@/src/domain/model";
import { getActionControls, getActionDefinition, isParameterRelevant } from "./action-controls";
import { action as createAction } from "./defaults";

function actionName(action: ComboAction, champion: ChampionDefinition | null) {
  if (action.kind === "summoner") return action.caster === "defender" ? `Target's ${action.key}` : action.key;
  if (action.label) return action.label;
  if (action.kind === "attack") return "Basic Attack";
  if (action.kind === "wait") return "Wait";
  return getActionDefinition(champion, action)?.label ?? action.key;
}

const fallbackParameterDefinitions: Record<string, ActionParameterDefinition> = {
  hitCount: { id: "hitCount", type: "number", label: "Hits", defaultValue: 1, min: 1, max: 2, step: 1 },
  wallCollision: { id: "wallCollision", type: "boolean", label: "Hits Terrain", defaultValue: false },
  chargePercent: { id: "chargePercent", type: "number", label: "Charge", defaultValue: 0, min: 0, max: 100, step: 5 },
};

/** Adds a summoner spell of either side. Only spells that change the damage are listed. */
function SummonerSpellMenu({ spells, champion, onAdd }: { spells: SummonerSpellDefinition[]; champion: ChampionDefinition | null; onAdd: (spell: SummonerSpellDefinition, caster?: "defender") => void }) {
  // Every summoner spell deals damage for a champion with an ability that responds to them.
  const anySpell = champion?.spells.some((spell) => spell.followsSummonerSpells);
  const sides = [
    { title: "Attacker", caster: undefined, spells: spells.filter((spell) => anySpell || spell.casters.includes("attacker")) },
    { title: "Target", caster: "defender" as const, spells: spells.filter((spell) => spell.casters.includes("defender")) },
  ];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size="sm" variant="outline" disabled={!spells.length} />}><PlusIcon /> Summoner spell <ChevronDownIcon /></DropdownMenuTrigger>
      <DropdownMenuContent className="w-44">
        {sides.map((side) => (
          <DropdownMenuGroup key={side.title}>
            <DropdownMenuLabel>{side.title}</DropdownMenuLabel>
            {side.spells.map((spell) => (
              <DropdownMenuItem key={spell.id} onClick={() => onAdd(spell, side.caster)}><img src={spell.icon} alt="" className="size-6" /> {spell.name}</DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const seconds = (value: number) => `${decimal(value, 1)} s`;
const waitsFor = { cooldown: "for its cooldown", attack: "for attack speed", reload: "to reload" };

/** Number fields follow the language of the browser, so this one takes text to show 0.15 like every other number. A comma works too. */
function SecondsInput({ value, onValueChange, ...props }: { value: number; onValueChange: (value: number) => void } & Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type">) {
  const [typed, setTyped] = useState<string | null>(null);
  const step = (amount: number) => { setTyped(null); onValueChange(Number(Math.max(0, value + amount).toFixed(2))); };
  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      value={typed ?? String(value)}
      onChange={(event) => {
        const text = event.target.value.replace(",", ".");
        if (!/^\d*\.?\d*$/.test(text)) return;
        setTyped(text);
        onValueChange(Number(text) || 0);
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        step(event.key === "ArrowUp" ? 0.05 : -0.05);
      }}
      onBlur={() => setTyped(null)}
    />
  );
}

export function ComboBuilder({
  combo,
  champion,
  summonerSpells,
  result,
  settings,
  ultimatePicker,
  onSuggest,
  onChange,
}: {
  combo: ComboAction[];
  champion: ChampionDefinition | null;
  summonerSpells: SummonerSpellDefinition[];
  result: SimulationResult | null;
  settings: ReactNode;
  /** Shown on every step with the ultimate, for a champion that copies one. */
  ultimatePicker?: ReactNode;
  /** Replaces the steps by a combo that suits the champion. Left out while that combo is already there. */
  onSuggest?: () => void;
  onChange: (combo: ComboAction[]) => void;
}) {
  const stepsById = useMemo(() => new Map(result?.steps.map((step) => [step.id, step])), [result]);
  /** What each step still deals after it, such as a burn that ticks. */
  const laterById = useMemo(() => new Map(combo.map((entry) => [entry.id, (result?.steps ?? []).reduce((total, step) => step.id.startsWith(`${entry.id}:`) ? total + step.healthDamage : total, 0)])), [combo, result]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const update = (id: string, next: Partial<ComboAction>) => onChange(combo.map((entry) => entry.id === id ? { ...entry, ...next } : entry));
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= combo.length) return;
    const next = [...combo];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const add = (kind: ComboAction["kind"], key: string, definition?: ActionDefinition) => onChange([...combo, {
    ...createAction(kind, key, definition?.defaultDelay ?? (kind === "wait" ? 1 : 0.15)),
    actionId: definition?.id ?? (kind === "wait" ? "system:wait" : `unresolved:${key}`),
    label: definition?.label,
    parameters: Object.fromEntries(definition?.parameters.map((parameter) => [parameter.id, parameter.defaultValue]) ?? []),
  }]);
  const addSummonerSpell = (spell: SummonerSpellDefinition, caster?: "defender") => onChange([...combo, { ...createAction("summoner", spell.name, 0), actionId: `summoner:${spell.id}`, ...(caster ? { caster } : {}) }]);
  const summonerIcon = (entry: ComboAction) => entry.kind === "summoner" ? summonerSpells.find((spell) => entry.actionId === `summoner:${spell.id}`)?.icon : undefined;
  const duplicate = (entry: ComboAction, index: number) => {
    const next = [...combo];
    next.splice(index + 1, 0, { ...entry, id: crypto.randomUUID(), parameters: { ...entry.parameters } });
    onChange(next);
  };
  const drop = (from: number, to: number) => {
    if (from === to || from < 0) return;
    const next = [...combo];
    const [entry] = next.splice(from, 1);
    next.splice(to, 0, entry);
    onChange(next);
  };

  return (
    <section className="panel">
      <div className="space-y-4 border-b border-border p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><h2 className="panel-title">Combo</h2>{settings}</div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Add a step">
            {champion?.actions.map((definition) => (
              <Button key={definition.id} size="sm" variant="outline" onClick={() => add(definition.kind, definition.key, definition)}><PlusIcon /> {definition.key}</Button>
            )) ?? <Button size="sm" variant="outline" onClick={() => add("attack", "AA")}><PlusIcon /> AA</Button>}
            <Button size="sm" variant="outline" onClick={() => add("wait", "WAIT")}><ClockIcon /> Wait</Button>
            <SummonerSpellMenu spells={summonerSpells} champion={champion} onAdd={addSummonerSpell} />
            {onSuggest && <Button size="sm" variant="ghost" onClick={onSuggest}><SparklesIcon /> Suggest a combo</Button>}
            {combo.length > 0 && <Button size="sm" variant="ghost" aria-label="Clear combo" onClick={() => onChange([])}><TrashIcon /> Clear</Button>}
          </div>
      </div>
        <div className="divide-y divide-border">
          {combo.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">Add an attack, ability or wait to start the combo.</div>}
          {combo.map((entry, index) => {
            const controls = new Set(getActionControls(champion, entry));
            const declaredParameters = getActionDefinition(champion, entry)?.parameters;
            const parameterDefinitions = declaredParameters?.length
              ? declaredParameters.filter((parameter) => controls.has(parameter.id))
              : [...controls].map((control) => fallbackParameterDefinitions[control]).filter(Boolean);
            const step = stepsById.get(entry.id);
            const later = laterById.get(entry.id) ?? 0;
            return (
            <div
              key={entry.id}
              onDragOver={(event) => {
                if (draggedIndex === null) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
              }}
              onDrop={(event) => {
                event.preventDefault();
                const from = Number(event.dataTransfer.getData("text/plain"));
                drop(Number.isInteger(from) ? from : draggedIndex ?? -1, index);
                setDraggedIndex(null);
              }}
              className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-1 px-2 py-3 hover:bg-muted/50 sm:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto] sm:px-3"
            >
              <button
                type="button"
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", String(index));
                  event.dataTransfer.setDragImage(event.currentTarget, 8, 8);
                  setDraggedIndex(index);
                }}
                onDragEnd={() => setDraggedIndex(null)}
                className="row-span-2 cursor-grab touch-none p-1 max-xl:py-3.5 sm:row-span-1 text-muted-foreground active:cursor-grabbing"
                aria-label={`Drag Action ${index + 1}`}
                title="Drag To Reorder"
              ><DragHandleIcon className="size-4" /></button>
              <span className="action-glyph row-span-2 sm:row-span-1" data-icon={summonerIcon(entry) ? true : undefined}>{entry.kind === "wait" ? <ClockIcon className="size-4" aria-hidden="true" /> : entry.kind === "summoner" ? <img src={summonerIcon(entry)} alt="" /> : entry.key}</span>
              <div className={entry.enabled ? "min-w-0" : "min-w-0 opacity-60"}>
                <div className="flex items-center gap-2">
                  <p className="truncate text-base font-medium">{actionName(entry, champion)}</p>
                  {!entry.enabled && <Badge variant="secondary">Off</Badge>}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1 ">
                    +<SecondsInput aria-label="Delay before action" value={entry.delay} onValueChange={(delay) => update(entry.id, { delay })} className="h-7 w-16 px-1 text-xs" />s
                  </div>
                  {entry.kind === "attack" && (
                    <Select value={entry.outcome} onValueChange={(value) => update(entry.id, { outcome: value as ComboAction["outcome"] })}>
                      <SelectTrigger size="sm" className="h-7 w-20 text-xs"><SelectValue>{(value) => typeof value === "string" ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : "Normal"}</SelectValue></SelectTrigger>
                      <SelectContent><SelectItem value="normal">Normal</SelectItem><SelectItem value="crit">Crit</SelectItem><SelectItem value="miss">Miss</SelectItem></SelectContent>
                    </Select>
                  )}
                  {entry.kind === "ability" && entry.key === "R" && ultimatePicker}
                  {parameterDefinitions.filter((parameter) => isParameterRelevant(parameter, entry.parameters, parameterDefinitions)).map((parameter) => {
                    const value = entry.parameters[parameter.id] ?? parameter.defaultValue;
                    if (parameter.type === "boolean") {
                      return <div key={parameter.id} className="flex items-center gap-1.5"><Switch size="sm" aria-label={parameter.label} checked={Boolean(value)} onCheckedChange={(checked) => update(entry.id, { parameters: { ...entry.parameters, [parameter.id]: checked } })} /> {parameter.label}</div>;
                    }
                    if (parameter.type === "select") {
                      return (
                        <div key={parameter.id} className="flex items-center gap-1">
                          {parameter.label}
                          <Select value={String(value)} onValueChange={(selected) => update(entry.id, { parameters: { ...entry.parameters, [parameter.id]: selected ?? String(parameter.defaultValue) } })}>
                            <SelectTrigger size="sm" className="h-7 max-w-44 text-xs" aria-label={parameter.label}><SelectValue>{(selected) => parameter.options?.find((option) => option.value === selected)?.label ?? String(selected)}</SelectValue></SelectTrigger>
                            <SelectContent>{parameter.options?.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                      );
                    }
                    return (
                      <div key={parameter.id} className="flex items-center gap-1">
                        {parameter.label}
                        <Input
                          aria-label={parameter.label}
                          type="number"
                          min={parameter.min}
                          max={parameter.max}
                          step={parameter.step}
                          value={typeof value === "number" ? value : ""}
                          placeholder={typeof parameter.defaultValue === "string" ? "All" : undefined}
                          onChange={(event) => {
                            if (event.target.value === "" && typeof parameter.defaultValue === "string") {
                              update(entry.id, { parameters: { ...entry.parameters, [parameter.id]: parameter.defaultValue } });
                              return;
                            }
                            const numeric = Number(event.target.value);
                            const minimum = parameter.min ?? Number.NEGATIVE_INFINITY;
                            const maximum = parameter.max ?? Number.POSITIVE_INFINITY;
                            update(entry.id, { parameters: { ...entry.parameters, [parameter.id]: Math.max(minimum, Math.min(maximum, Number.isFinite(numeric) ? numeric : Number(parameter.defaultValue))) } });
                          }}
                          className="h-7 w-14 px-1 text-xs"
                        />
                        {parameter.id === "chargePercent" ? "%" : null}
                      </div>
                    );
                  })}
                </div>
                {step?.unlearned && <p className="mt-1.5 text-sm text-warning">No skill points yet, does nothing</p>}
                {(step?.waited ?? 0) >= 0.05 && <p className="mt-1.5 text-sm text-foreground">Waits {seconds(step!.waited!)} {waitsFor[step!.waitedFor ?? "cooldown"]}</p>}
              </div>
              <div className="min-w-16 text-right">
                {step && entry.kind !== "wait" && <>{entry.caster !== "defender" && <strong className="block text-lg leading-tight font-semibold">{whole(step.healthDamage)}</strong>}{later >= 0.5 && <span className="block text-sm">+{whole(later)} later</span>}<span className="text-sm text-muted-foreground">{whole(step.targetHealth)} left</span></>}
                {!step && result?.lethalStepId && entry.enabled && entry.kind !== "wait" && <span className="text-sm text-muted-foreground">After the kill</span>}
              </div>
              <div className="col-span-2 flex items-center justify-end gap-1 sm:col-span-1">
              <Switch className="mr-2" checked={entry.enabled} onCheckedChange={(checked) => update(entry.id, { enabled: checked })} aria-label={`Enable action ${index + 1}`} />
              <div className="flex items-center">
                <Button variant="ghost" size="icon-sm" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move action up"><ArrowUpIcon /></Button>
                <Button variant="ghost" size="icon-sm" onClick={() => move(index, 1)} disabled={index === combo.length - 1} aria-label="Move action down"><ArrowDownIcon /></Button>
              </div>
              <div className="flex items-center">
                <Button variant="ghost" size="icon-sm" onClick={() => duplicate(entry, index)} aria-label="Duplicate action"><Square2StackIcon /></Button>
                <Button variant="ghost" size="icon-sm" onClick={() => onChange(combo.filter((candidate) => candidate.id !== entry.id))} aria-label="Remove action"><TrashIcon /></Button>
              </div>
              </div>
            </div>
            );
          })}
        </div>
    </section>
  );
}
