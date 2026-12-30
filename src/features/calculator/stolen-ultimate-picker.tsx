"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ChampionDefinition } from "@/src/domain/model";
import { PickerDialog, type PickerEntity } from "./picker-dialog";

/** Chooses whose ultimate is used. Every step with the ultimate shares the choice. */
export function StolenUltimatePicker({ owner, targetId, entities, onSelect }: {
  owner: ChampionDefinition | null;
  targetId: number;
  entities: PickerEntity[];
  onSelect: (championId: number) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="xs" className="h-7 gap-1.5" onClick={() => setOpen(true)} aria-label={`Stolen from ${owner?.name ?? "the target"}, change`}>
        {owner && <img src={owner.icon} alt="" className="size-4 object-cover" />}
        From {owner?.name ?? "..."}{owner?.id === targetId ? " (target)" : ""}
      </Button>
      <PickerDialog
        open={open}
        onOpenChange={setOpen}
        title="Choose Champion"
        description="Whose ultimate is used. Choose the target to keep following the target."
        entities={entities}
        selectedIds={owner ? [owner.id] : []}
        onSelect={(id) => { onSelect(id); setOpen(false); }}
      />
    </>
  );
}
