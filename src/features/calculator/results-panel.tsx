"use client";

import { Fragment } from "react";
import { ExclamationTriangleIcon } from "@heroicons/react/16/solid";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { decimal, whole as rounded } from "@/src/domain/format";
import type { DamageVector, SimulationResult } from "@/src/domain/model";
import { rankedParts, readableTriggers, type ReadableTrigger } from "@/src/domain/readable-triggers";

function DamageCells({ damage }: { damage: DamageVector }) {
  return (
    <>
      <TableCell className="text-physical">{rounded(damage.physical)}</TableCell>
      <TableCell className="text-magic">{rounded(damage.magic)}</TableCell>
      <TableCell className="text-foreground">{rounded(damage.true)}</TableCell>
      <TableCell className="font-semibold">{rounded(damage.total)}</TableCell>
    </>
  );
}

function BreakdownTable({ before, after }: { before: DamageVector; after: DamageVector }) {
  return (
    <Table className="[&_td]:px-1 [&_th]:px-1 sm:[&_td]:px-2 sm:[&_th]:px-2">
      <TableHeader><TableRow><TableHead><span className="sr-only">Moment</span></TableHead><TableHead>Physical</TableHead><TableHead>Magic</TableHead><TableHead>True</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
      <TableBody>
        <TableRow><TableCell className="text-muted-foreground">Before<span className="hidden sm:inline"> resistances</span></TableCell><DamageCells damage={before} /></TableRow>
        <TableRow><TableCell className="text-muted-foreground">After<span className="hidden sm:inline"> resistances</span></TableCell><DamageCells damage={after} /></TableRow>
      </TableBody>
    </Table>
  );
}

function Formula({ text, rank }: { text: string; rank?: number }) {
  return rankedParts(text, rank).map((part, index) => part.tone === "chosen"
    ? <strong key={index} className="font-semibold text-foreground">{part.text}</strong>
    : <span key={index} className={part.tone === "other" ? "text-muted-foreground" : undefined}>{part.text}</span>);
}

function TriggerNode({ trigger }: { trigger: ReadableTrigger }) {
  return (
    <div className="text-sm">
      <div className="flex justify-between gap-3">
        <span><Badge variant="secondary" className="mr-2 capitalize">{trigger.source}</Badge>{trigger.label}{trigger.times > 1 && ` x ${trigger.times}`}</span>
        <strong>{trigger.kind === "state" ? "" : rounded(trigger.postMitigation.total)}</strong>
      </div>
      {trigger.note && <p className="mt-1 text-muted-foreground"><Formula text={trigger.note} rank={trigger.rank} /></p>}
    </div>
  );
}

export function ResultsPanel({ result, error }: { result: SimulationResult | null; error?: string | null }) {
  if (error) return <Alert variant="destructive"><ExclamationTriangleIcon /><AlertTitle>This cannot be calculated</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>;
  if (!result) return <section className="panel grid min-h-40 place-items-center p-4 text-sm text-muted-foreground">Loading the selected champions...</section>;
  const kill = result.steps.findIndex((step) => step.id === result.lethalStepId);
  return (
    <section className="panel p-4 sm:p-5">
      <h2 className="panel-title">Full breakdown</h2>
      <p className="mt-1 text-sm text-muted-foreground">Open a step to see how its damage is made up. The value of your rank is highlighted.</p>
      {result.warnings.length > 0 && (
        <Alert className="mt-4"><ExclamationTriangleIcon /><AlertTitle>Check this result</AlertTitle><AlertDescription>{result.warnings.join(" ")}</AlertDescription></Alert>
      )}
      <div className="mt-4"><BreakdownTable before={result.totals.preMitigation} after={result.totals.postMitigation} /></div>
          <Accordion className="mt-4 border-t border-border">
            {result.steps.map((step, index) => (
              <Fragment key={step.id}>
              {kill >= 0 && index === kill + 1 && <h3 className="border-b border-border pt-5 pb-2 text-sm font-medium text-muted-foreground">After the kill</h3>}
              <AccordionItem value={step.id} className="border-border">
                <AccordionTrigger className="hover:no-underline">
                  <div className="grid w-full grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-2 pr-3">
                    <span className="text-left font-normal text-muted-foreground">{decimal(step.timestamp)} s</span>
                    <span className="truncate text-left">{step.label}</span>
                    <strong className="text-sm">{rounded(step.healthDamage)}</strong>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pb-4">
                  <BreakdownTable before={step.preMitigation} after={step.postMitigation} />
                  <div className="grid grid-cols-3 gap-2 text-sm text-muted-foreground">
                    <span>Health left <strong className="block text-base font-semibold text-foreground">{rounded(step.targetHealth)}</strong></span>
                    <span>Shield absorbed <strong className="block text-base font-semibold text-foreground">{rounded(step.shieldAbsorbed)}</strong></span>
                    <span>Overkill <strong className="block text-base font-semibold text-foreground">{rounded(step.overkill)}</strong></span>
                  </div>
                  <div><p className="text-sm text-muted-foreground">Formula</p><p className="mt-0.5 text-sm leading-6"><Formula text={step.formula} rank={step.rank} /></p></div>
                  {readableTriggers(step.triggers).filter((trigger) => trigger.kind === "state" || trigger.note !== step.formula).map((trigger, triggerIndex) => <TriggerNode key={`${trigger.label}-${triggerIndex}`} trigger={trigger} />)}
                  {step.warnings.map((warning) => <p key={warning} className="text-sm text-warning">{warning}</p>)}
                </AccordionContent>
              </AccordionItem>
              </Fragment>
            ))}
          </Accordion>
    </section>
  );
}
