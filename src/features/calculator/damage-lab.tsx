"use client";

import { useEffect, useMemo, useState } from "react";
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
import { Verdict } from "./verdict";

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

  const share = async () => {
    const fragment = encodeScenario(activeScenario);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${fragment}`);
    try { await navigator.clipboard.writeText(window.location.href); } catch { /* The URL remains in the address bar. */ }
    setShared(true);
    window.setTimeout(() => setShared(false), 1800);
  };

  const settings = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      <Select value={scenario.randomnessMode} onValueChange={(randomnessMode) => setScenario((current) => ({ ...current, randomnessMode: randomnessMode as ScenarioV2["randomnessMode"] }))}>
        <SelectTrigger size="sm" className="w-40" aria-label="How critical strikes count">
          <SelectValue>{(value) => value === "expected" ? "Expected value" : "Deterministic"}</SelectValue>
        </SelectTrigger>
        <SelectContent><SelectItem value="deterministic">Deterministic</SelectItem><SelectItem value="expected">Expected value</SelectItem></SelectContent>
      </Select>
      <div className="flex items-center gap-2"><Switch size="sm" aria-label="Continue after lethal" checked={scenario.settings.continueAfterLethal} onCheckedChange={(continueAfterLethal) => setScenario((current) => ({ ...current, settings: { ...current.settings, continueAfterLethal } }))} /> Continue after lethal</div>
    </div>
  );
  const attackerPanel = (
    <CombatantPanel side="attacker" config={scenario.attacker} champion={attackerChampion} champions={data.champions} items={data.items} runes={data.runes} runeStyles={data.runeStyles} patch={data.patch} stats={attackerStats} onChange={(attacker) => setScenario((current) => ({ ...current, attacker }))} />
  );
  const targetPanel = (
    <CombatantPanel side="target" config={scenario.defender} champion={defenderChampion} champions={data.champions} items={data.items} runes={data.runes} runeStyles={data.runeStyles} patch={data.patch} stats={defenderStats} onChange={(defender) => setScenario((current) => ({ ...current, defender }))} />
  );
  const chooseUltimate = (championId: number) => setScenario((current) => {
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
  const comboPanel = <ComboBuilder combo={activeScenario.combo} champion={comboChampion} summonerSpells={data.summonerSpells} result={calculation.result} settings={settings} ultimatePicker={ultimatePicker} onChange={(combo) => setScenario((current) => ({ ...current, combo }))} />;
  const resultsPanel = <ResultsPanel result={calculation.result} error={calculation.error ?? championError ?? data.error} />;

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-[1740px] items-center justify-between gap-4 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark className="h-7 w-auto" />
            <div>
              <p className="panel-title">All In</p>
              <p className="text-sm text-muted-foreground"><span className="hidden sm:inline">LoL combo damage calculator, </span>patch {data.patch || "..."}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" size="sm" />}><Square3Stack3DIcon /> Coverage</SheetTrigger>
              <SheetContent className="border-border bg-popover sm:max-w-md">
                <SheetHeader><SheetTitle>Patch Coverage</SheetTitle><SheetDescription>Every imported effect carries an explicit coverage classification.</SheetDescription></SheetHeader>
                <div className="space-y-4 overflow-y-auto px-4 pb-6">
                  <Card><CardContent className="grid grid-cols-3 gap-2 pt-5 text-center">
                    <div><strong className="block text-xl">{data.manifest?.championCount ?? 0}</strong><span className="text-xs text-muted-foreground">Champions</span></div>
                    <div><strong className="block text-xl">{data.manifest?.itemCount ?? 0}</strong><span className="text-xs text-muted-foreground">Items</span></div>
                    <div><strong className="block text-xl">{data.manifest?.runeCount ?? 0}</strong><span className="text-xs text-muted-foreground">Perks</span></div>
                  </CardContent></Card>
                  <Alert><CircleStackIcon /><AlertTitle>Immutable Source Snapshot</AlertTitle><AlertDescription>CommunityDragon definitions and Riot static base stats are hashed and stored under patch {data.patch}. Share links keep that patch ID.</AlertDescription></Alert>
                  {data.manifest?.notModeled?.length ? (
                    <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                      <p className="mb-2 text-xs font-semibold text-warning">New champions, not fully modeled yet: {data.manifest.notModeled.length}</p>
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
                      <p className="mb-2 text-xs font-semibold text-warning">Visible exceptions: {data.manifest.unsupportedSpells.length}</p>
                      <div className="space-y-2 text-xs text-muted-foreground">
                        {data.manifest.unsupportedSpells.map((spell) => <p key={`${spell.champion}-${spell.key}`}><strong className="text-foreground">{spell.champion} {spell.key}</strong> - {spell.name}</p>)}
                      </div>
                    </div>
                  ) : null}
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p><Badge className="mr-2 bg-primary/10 text-primary">Modeled</Badge> The engine has an explicit packet or state hook.</p>
                    <p><Badge variant="secondary" className="mr-2">Partially Modeled</Badge> The primary formula is preserved, but at least one combat-relevant behavior still needs an explicit state module.</p>
                    <p><Badge variant="outline" className="mr-2">Stat-Only</Badge> Stats are applied, but no separate combat proc exists.</p>
                    <p><Badge variant="outline" className="mr-2">Out Of Scope</Badge> The reviewed effect does not change the supported one-on-one damage result.</p>
                    <p><Badge variant="outline" className="mr-2 border-warning/40 text-warning">Unsupported</Badge> The effect matters to the duel, but is not simulated yet. Its tooltip remains visible and the result shows a warning.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="rounded-lg border border-border bg-background/25 p-3"><strong className="block text-lg text-warning">{(data.manifest?.itemCoverage.unsupported ?? 0) + (data.manifest?.itemCoverage.partial ?? 0)}</strong>item effects need more modeling</div>
                    <div className="rounded-lg border border-border bg-background/25 p-3"><strong className="block text-lg text-warning">{(data.manifest?.runeCoverage.unsupported ?? 0) + (data.manifest?.runeCoverage.partial ?? 0)}</strong>rune effects need more modeling</div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            <Button variant="outline" size="sm" onClick={share}>{shared ? <LinkIcon /> : <ShareIcon />}{shared ? "Copied" : "Share"}</Button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1740px] px-4 py-6 lg:px-8">
        {data.loading && <Alert className="mb-5"><CircleStackIcon /><AlertTitle>Loading Patch Snapshot</AlertTitle><AlertDescription>Preparing champion, item, and rune indexes.</AlertDescription></Alert>}
        {incompatibleScenario && <Alert className="mb-5"><LinkIcon /><AlertTitle>Incompatible Shared Scenario</AlertTitle><AlertDescription>This link uses an older scenario schema and was not imported. A new schema 2 scenario has been opened instead.</AlertDescription></Alert>}

        {data.unavailablePatch && <Alert className="mb-5"><LinkIcon /><AlertTitle>Shared Patch No Longer Available</AlertTitle><AlertDescription>This link was made on patch {data.unavailablePatch}. It now uses patch {data.patch}, so results may differ from what was shared.</AlertDescription></Alert>}

        <Verdict result={calculation.result} combo={activeScenario.combo} attackerName={attackerChampion?.name} attackerLevel={scenario.attacker.level} targetName={defenderChampion?.name} />

        <div className="hidden grid-cols-[minmax(270px,0.78fr)_minmax(540px,1.5fr)_minmax(270px,0.78fr)] items-start gap-4 xl:grid">
          {attackerPanel}
          <div className="space-y-5">{comboPanel}{resultsPanel}</div>
          {targetPanel}
        </div>

        <Tabs defaultValue="attacker" className="xl:hidden">
          <TabsList className="sticky top-2 z-30 grid h-11 w-full grid-cols-4 border border-border bg-card p-1">
            <TabsTrigger value="attacker">Attacker</TabsTrigger><TabsTrigger value="target">Target</TabsTrigger><TabsTrigger value="combo">Combo</TabsTrigger><TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>
          <TabsContent value="attacker" className="pt-3">{attackerPanel}</TabsContent>
          <TabsContent value="target" className="pt-3">{targetPanel}</TabsContent>
          <TabsContent value="combo" className="pt-3">{comboPanel}</TabsContent>
          <TabsContent value="results" className="pt-3">{resultsPanel}</TabsContent>
        </Tabs>

        <footer className="mt-8 flex flex-col justify-between gap-4 border-t border-border/60 py-6 text-xs leading-5 text-muted-foreground sm:flex-row">
          <div><p className="text-foreground">All In is a free, unaffiliated fan project.</p><p>League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc. This project is not endorsed by Riot Games.</p></div>
          <div className="sm:text-right"><p>Game definitions and functional icons from <a className="text-foreground underline underline-offset-4" href="https://communitydragon.org/" target="_blank" rel="noreferrer">CommunityDragon</a>.</p><p>Snapshot generated {data.manifest ? new Date(data.manifest.generatedAt).toLocaleDateString() : "..."}.</p></div>
        </footer>
      </div>
    </main>
  );
}
