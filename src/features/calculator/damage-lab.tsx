"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CircleStackIcon, LinkIcon, ShareIcon, Square3Stack3DIcon } from "@heroicons/react/16/solid";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ChampionDefinition, ScenarioV2, SimulationResult } from "@/src/domain/model";
import { decodeScenario, encodeScenario, hasIncompatibleScenario } from "@/src/domain/scenario";
import { suggestCombo } from "@/src/domain/suggest-combo";
import { simulate } from "@/src/domain/simulate";
import { resolveStats } from "@/src/domain/stats";
import { stolenFrom, stolenUltimateInput, withStolenUltimate } from "@/src/domain/stolen-ultimate";
import { CombatantPanel } from "./combatant-panel";
import { ComboBuilder } from "./combo-builder";
import { withGearOptions } from "@/src/domain/gear-options";
import { sanitizeComboForChampion } from "./action-controls";
import { defaultScenario } from "./defaults";
import { BrandMark } from "./brand-mark";
import { ResultsPanel } from "./results-panel";
import { StolenUltimatePicker } from "./stolen-ultimate-picker";
import { useGameData } from "./use-game-data";
import { Verdict, VerdictLine } from "./verdict";

const STORAGE_KEY = "all-in:scenario-v2";

/** Shared links keep their patch. A visitor's own saved setup follows the current patch. */
function restoredScenario(): { scenario: ScenarioV2; patch?: string } | null {
  if (typeof window === "undefined") return null;
  const shared = decodeScenario(window.location.hash);
  if (shared) return { scenario: shared, patch: shared.patch || undefined };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) as ScenarioV2 : null;
    return parsed?.schemaVersion === 2 ? { scenario: parsed } : null;
  } catch {
    return null;
  }
}

export function DamageLab() {
  const [scenario, setScenario] = useState<ScenarioV2>(() => defaultScenario(""));
  const [requestedPatch, setRequestedPatch] = useState<string>();
  const [restorationComplete, setRestorationComplete] = useState(false);
  const data = useGameData(requestedPatch);
  const dataPatch = data.patch;
  const loadChampion = data.loadChampion;
  const [attackerChampion, setAttackerChampion] = useState<ChampionDefinition | null>(null);
  const [defenderChampion, setDefenderChampion] = useState<ChampionDefinition | null>(null);
  const [championError, setChampionError] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const [incompatibleScenario, setIncompatibleScenario] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const restored = restoredScenario();
      setIncompatibleScenario(hasIncompatibleScenario(window.location.hash));
      if (restored) {
        setScenario(restored.scenario);
        setRequestedPatch(restored.patch);
      }
      setRestorationComplete(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // On small screens a short version of the result takes over once the full one is scrolled away.
  const verdictRef = useRef<HTMLDivElement>(null);
  const [verdictGone, setVerdictGone] = useState(false);
  useEffect(() => {
    if (!verdictRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setVerdictGone(!entry.isIntersecting), { rootMargin: "-56px 0px 0px" });
    observer.observe(verdictRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!dataPatch) return;
    let cancelled = false;
    Promise.all([loadChampion(scenario.attacker.championId), loadChampion(scenario.defender.championId)])
      .then(([attacker, defender]) => {
        if (cancelled) return;
        setAttackerChampion(attacker);
        setDefenderChampion(defender);
        setChampionError(null);
      })
      .catch((reason) => { if (!cancelled) setChampionError(reason instanceof Error ? reason.message : "Champion data could not be loaded."); });
    return () => { cancelled = true; };
  }, [dataPatch, loadChampion, scenario.attacker.championId, scenario.defender.championId]);

  // Some champions cast the ultimate of another one, which takes the place of their own in the combo.
  const ultimateOwnerId = stolenFrom(attackerChampion, scenario.attacker.inputs, scenario.defender.championId);
  const [ultimateOwner, setUltimateOwner] = useState<ChampionDefinition | null>(null);
  useEffect(() => {
    if (!dataPatch || ultimateOwnerId === null) return;
    let cancelled = false;
    loadChampion(ultimateOwnerId)
      .then((owner) => { if (!cancelled) setUltimateOwner(owner); })
      .catch((reason) => { if (!cancelled) setChampionError(reason instanceof Error ? reason.message : "Champion data could not be loaded."); });
    return () => { cancelled = true; };
  }, [dataPatch, loadChampion, ultimateOwnerId]);
  const loadedOwner = ultimateOwner?.id === ultimateOwnerId ? ultimateOwner : null;
  const itemIndex = useMemo(() => new Map(data.items.map((item) => [item.id, item])), [data.items]);
  const runeIndex = useMemo(() => new Map(data.runes.map((rune) => [rune.id, rune])), [data.runes]);
  const summonerIndex = useMemo(() => new Map(data.summonerSpells.map((spell) => [spell.id, spell])), [data.summonerSpells]);
  const { itemIds, runeIds, shardIds } = scenario.attacker;
  // Until that ultimate is loaded nothing is calculated, so a step keeps the options that were chosen for it.
  const comboChampion = useMemo(() => {
    const champion = !attackerChampion || ultimateOwnerId === null ? attackerChampion : loadedOwner && withStolenUltimate(attackerChampion, loadedOwner);
    return champion && withGearOptions(champion, [
      ...itemIds.flatMap((id) => itemIndex.get(id) ?? []), ...[...runeIds, ...(shardIds ?? [])].flatMap((id) => (id === null ? undefined : runeIndex.get(id)) ?? []),
    ]);
  }, [attackerChampion, ultimateOwnerId, loadedOwner, itemIds, runeIds, shardIds, itemIndex, runeIndex]);

  const activeScenario = useMemo(() => {
    const patched = !dataPatch || scenario.patch === dataPatch ? scenario : { ...scenario, patch: dataPatch };
    if (!comboChampion || comboChampion.id !== scenario.attacker.championId) return patched;
    return { ...patched, combo: sanitizeComboForChampion(patched.combo, comboChampion) };
  }, [scenario, dataPatch, comboChampion]);

  useEffect(() => {
    if (!restorationComplete || !activeScenario.patch) return;
    const timer = window.setTimeout(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(activeScenario)), 180);
    return () => window.clearTimeout(timer);
  }, [activeScenario, restorationComplete]);

  const championIndex = useMemo(() => {
    const map = new Map<number, ChampionDefinition>();
    if (defenderChampion) map.set(defenderChampion.id, defenderChampion);
    if (comboChampion) map.set(comboChampion.id, comboChampion);
    return map;
  }, [comboChampion, defenderChampion]);

  const calculation = useMemo<{ result: SimulationResult | null; error: string | null }>(() => {
    if (!comboChampion || !defenderChampion) return { result: null, error: null };
    try {
      return { result: simulate(activeScenario, championIndex, itemIndex, runeIndex, summonerIndex), error: null };
    } catch (reason) {
      return { result: null, error: reason instanceof Error ? reason.message : "The scenario could not be calculated." };
    }
  }, [comboChampion, defenderChampion, activeScenario, championIndex, itemIndex, runeIndex, summonerIndex]);

  const attackerStats = attackerChampion ? calculation.result?.openingStats.attacker ?? resolveStats(scenario.attacker, attackerChampion, itemIndex, runeIndex) : null;
  const defenderStats = defenderChampion ? calculation.result?.openingStats.defender ?? resolveStats(scenario.defender, defenderChampion, itemIndex, runeIndex) : null;

  /** Once a shared setup is changed it is the visitor's own, so a reload must not bring the link back. */
  const edit = (change: (current: ScenarioV2) => ScenarioV2) => {
    if (window.location.hash) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    setScenario(change);
  };

  const share = async () => {
    const fragment = encodeScenario(activeScenario, comboChampion);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${fragment}`);
    try { await navigator.clipboard.writeText(window.location.href); } catch { /* The URL remains in the address bar. */ }
    setShared(true);
    window.setTimeout(() => setShared(false), 1800);
  };

  /** Looks for a combo that suits the attacker. A combo the visitor made is only replaced when they ask for it. */
  const suggest = async (attacker: ScenarioV2["attacker"], asked: boolean) => {
    if (!defenderChampion) return;
    if (asked) edit((current) => current);
    try {
      const champion = await loadChampion(attacker.championId);
      const ownerId = stolenFrom(champion, attacker.inputs, scenario.defender.championId);
      const complete = ownerId === null ? champion : withStolenUltimate(champion, await loadChampion(ownerId));
      const combo = suggestCombo({ ...scenario, patch: dataPatch ?? scenario.patch, attacker }, complete, new Map([[defenderChampion.id, defenderChampion]]), itemIndex, runeIndex);
      setScenario((current) => current.attacker.championId === attacker.championId && (asked || current.comboFor !== undefined) ? { ...current, combo, comboFor: attacker.championId } : current);
    } catch { /* The champion that did not load already shows its own error. */ }
  };
  const changeAttacker = (attacker: ScenarioV2["attacker"]) => {
    edit((current) => ({ ...current, attacker }));
    if (attacker.championId !== scenario.attacker.championId && scenario.comboFor !== undefined) void suggest(attacker, false);
  };

  /** How many abilities, items and runes of this patch carry a label. */
  const counts = (label: "partial" | "unsupported") => [data.manifest?.spellCoverage, data.manifest?.itemCoverage, data.manifest?.runeCoverage, data.manifest?.championSourceCoverage]
    .reduce((total, coverage) => total + ((coverage as Record<string, number> | undefined)?.[label] ?? 0), 0);

  const settings = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      <Select value={scenario.randomnessMode} onValueChange={(randomnessMode) => edit((current) => ({ ...current, randomnessMode: randomnessMode as ScenarioV2["randomnessMode"] }))}>
        <SelectTrigger size="sm" className="w-40" aria-label="How critical strikes count">
          <SelectValue>{(value) => value === "expected" ? "Average crits" : "Crits as chosen"}</SelectValue>
        </SelectTrigger>
        <SelectContent><SelectItem value="deterministic">Crits as chosen</SelectItem><SelectItem value="expected">Average crits</SelectItem></SelectContent>
      </Select>
      <div className="flex items-center gap-2"><Switch size="sm" aria-label="Keep going after the kill" checked={scenario.settings.continueAfterLethal} onCheckedChange={(continueAfterLethal) => edit((current) => ({ ...current, settings: { ...current.settings, continueAfterLethal } }))} /> Keep going after the kill</div>
    </div>
  );
  const attackerPanel = (
    <CombatantPanel side="attacker" config={scenario.attacker} champion={attackerChampion} champions={data.champions} items={data.items} runes={data.runes} runeStyles={data.runeStyles} patch={data.patch} stats={attackerStats} onChange={changeAttacker} />
  );
  const targetPanel = (
    <CombatantPanel side="target" config={scenario.defender} champion={defenderChampion} champions={data.champions} items={data.items} runes={data.runes} runeStyles={data.runeStyles} patch={data.patch} stats={defenderStats} onChange={(defender) => edit((current) => ({ ...current, defender }))} />
  );
  const chooseUltimate = (championId: number) => edit((current) => {
    const inputs = { ...current.attacker.inputs, [stolenUltimateInput(current.attacker.championId)]: championId };
    if (championId === current.defender.championId) delete inputs[stolenUltimateInput(current.attacker.championId)];
    return { ...current, attacker: { ...current.attacker, inputs } };
  });
  const ultimatePicker = ultimateOwnerId === null ? undefined : (
    <StolenUltimatePicker
      owner={loadedOwner}
      targetId={scenario.defender.championId}
      entities={data.champions.filter((entry) => entry.id !== scenario.attacker.championId).sort((left, right) => left.name.localeCompare(right.name, "en", { sensitivity: "base" })).map((entry) => ({ id: entry.id, name: entry.name, icon: entry.icon, subtitle: entry.title, categories: entry.roles }))}
      onSelect={chooseUltimate}
    />
  );
  const comboPanel = <ComboBuilder combo={activeScenario.combo} champion={comboChampion} summonerSpells={data.summonerSpells} result={calculation.result} settings={settings} ultimatePicker={ultimatePicker} onSuggest={scenario.comboFor === scenario.attacker.championId ? undefined : () => void suggest(scenario.attacker, true)} onChange={(combo) => edit((current) => ({ ...current, combo, comboFor: undefined }))} />;
  const resultsPanel = <ResultsPanel result={calculation.result} error={calculation.error ?? championError ?? data.error} />;

  return (
    <main className="min-h-screen overflow-x-clip bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-[1740px] items-center justify-between gap-2 px-4 py-3 sm:gap-4 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark className="h-7 w-auto" />
            <div>
              <p className="panel-title">All In</p>
              <p className="text-sm text-muted-foreground"><span className="hidden sm:inline">LoL combo damage calculator, </span>patch {data.patch || "..."}</p>
            </div>
          </div>
          <div className="flex items-center sm:gap-2">
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" size="sm" />}><Square3Stack3DIcon /> What counts</SheetTrigger>
              <SheetContent className="border-border bg-popover sm:max-w-md">
                <SheetHeader><SheetTitle>What counts</SheetTitle><SheetDescription>What the calculator includes on patch {data.patch}. The same words appear next to every ability, item and rune.</SheetDescription></SheetHeader>
                <div className="space-y-4 overflow-y-auto px-4 pb-6">
                  <Card><CardContent className="grid grid-cols-3 gap-2 pt-5 text-center">
                    <div><strong className="block text-xl">{data.manifest?.championCount ?? 0}</strong><span className="text-xs text-muted-foreground">Champions</span></div>
                    <div><strong className="block text-xl">{data.manifest?.itemCount ?? 0}</strong><span className="text-xs text-muted-foreground">Items</span></div>
                    <div><strong className="block text-xl">{data.manifest?.runeCount ?? 0}</strong><span className="text-xs text-muted-foreground">Runes</span></div>
                  </CardContent></Card>
                  {data.manifest?.notModeled?.length ? (
                    <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                      <p className="mb-2 text-xs font-semibold text-warning">New champions, not fully included yet: {data.manifest.notModeled.length}</p>
                      <p className="text-xs text-muted-foreground">{data.manifest.notModeled.map((entry) => entry.name).join(", ")}. Only the main damage of their abilities counts.</p>
                    </div>
                  ) : null}
                  {data.manifest?.needsReview?.length ? (
                    <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                      <p className="mb-2 text-xs font-semibold text-warning">Changed since last review: {data.manifest.needsReview.length}</p>
                      <div className="space-y-2 text-xs text-muted-foreground">{data.manifest.needsReview.map((entry) => <p key={entry.id}>{entry.name}</p>)}</div>
                    </div>
                  ) : null}
                  {data.manifest?.unsupportedSpells.length ? (
                    <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                      <p className="mb-2 text-xs font-semibold text-warning">Abilities that are not included yet: {data.manifest.unsupportedSpells.length}</p>
                      <div className="space-y-2 text-xs text-muted-foreground">
                        {data.manifest.unsupportedSpells.map((spell) => <p key={`${spell.champion}-${spell.key}`}><strong className="text-foreground">{spell.champion} {spell.key}</strong> - {spell.name}</p>)}
                      </div>
                    </div>
                  ) : null}
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p><Badge className="mr-2 bg-primary/10 text-primary">Included</Badge> Everything that changes the damage counts.</p>
                    {counts("partial") > 0 && <p><Badge variant="secondary" className="mr-2">Partly included</Badge> The main damage counts, but a part is still missing.</p>}
                    <p><Badge variant="outline" className="mr-2">Stats only</Badge> Only the listed stats change the damage, and they count.</p>
                    <p><Badge variant="outline" className="mr-2">No effect on damage</Badge> It does something else, such as healing or movement.</p>
                    {counts("unsupported") > 0 && <p><Badge variant="outline" className="mr-2 border-warning/40 text-warning">Not included yet</Badge> It would change the damage, but does not count yet. The result shows a warning.</p>}
                  </div>
                  <div className="space-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
                    <h3 className="font-medium text-foreground">What does not count</h3>
                    <p>The time it takes to cast an ability or swing an attack. Cooldowns and attack speed do count, so a real fight takes a little longer than shown.</p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            <Button variant="outline" size="sm" onClick={share}>{shared ? <LinkIcon /> : <ShareIcon />}{shared ? "Copied" : "Share"}</Button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1740px] px-4 py-6 lg:px-8">
        {data.loading && <Alert className="mb-5"><CircleStackIcon /><AlertTitle>Loading game data</AlertTitle><AlertDescription>Getting the champions, items and runes of this patch.</AlertDescription></Alert>}
        {incompatibleScenario && <Alert className="mb-5"><LinkIcon /><AlertTitle>This link no longer works</AlertTitle><AlertDescription>It was made with an older version of All In. The standard setup is shown instead.</AlertDescription></Alert>}

        {data.unavailablePatch && <Alert className="mb-5"><LinkIcon /><AlertTitle>That patch is no longer available</AlertTitle><AlertDescription>This link was made on patch {data.unavailablePatch}. It now uses patch {data.patch}, so results may differ from what was shared.</AlertDescription></Alert>}

        <div ref={verdictRef}><Verdict result={calculation.result} combo={activeScenario.combo} attackerName={attackerChampion?.name} attackerLevel={scenario.attacker.level} targetName={defenderChampion?.name} /></div>

        <div className="hidden grid-cols-[minmax(270px,0.78fr)_minmax(540px,1.5fr)_minmax(270px,0.78fr)] items-start gap-4 xl:grid">
          {attackerPanel}
          <div className="space-y-5">{comboPanel}{resultsPanel}</div>
          {targetPanel}
        </div>

        <Tabs defaultValue="attacker" className="xl:hidden">
          <div className="sticky top-14 z-30 -mx-4 bg-background px-4 pb-2 lg:-mx-8 lg:px-8">
            {verdictGone && <div className="absolute inset-x-0 bottom-full h-14 bg-background px-4 lg:px-8" aria-hidden="true"><VerdictLine result={calculation.result} combo={activeScenario.combo} targetName={defenderChampion?.name} /></div>}
            <TabsList className="grid w-full grid-cols-4 border border-border bg-card p-1">
            <TabsTrigger value="attacker">Attacker</TabsTrigger><TabsTrigger value="target">Target</TabsTrigger><TabsTrigger value="combo">Combo</TabsTrigger><TabsTrigger value="results">Results</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="attacker" className="pt-1">{attackerPanel}</TabsContent>
          <TabsContent value="target" className="pt-1">{targetPanel}</TabsContent>
          <TabsContent value="combo" className="pt-1">{comboPanel}</TabsContent>
          <TabsContent value="results" className="pt-1">{resultsPanel}</TabsContent>
        </Tabs>

        <footer className="mt-8 flex flex-col justify-between gap-4 border-t border-border/60 py-6 text-xs leading-5 text-muted-foreground sm:flex-row">
          <div><p className="text-foreground">All In is a free, unaffiliated fan project.</p><p>League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc. This project is not endorsed by Riot Games.</p></div>
          <div className="sm:text-right"><p>Game definitions and functional icons from <a className="text-foreground underline underline-offset-4" href="https://communitydragon.org/" target="_blank" rel="noreferrer">CommunityDragon</a>.</p><p>Game data from {data.manifest ? new Date(data.manifest.generatedAt).toLocaleDateString("en-US", { dateStyle: "long" }) : "..."}.</p></div>
        </footer>
      </div>
    </main>
  );
}
