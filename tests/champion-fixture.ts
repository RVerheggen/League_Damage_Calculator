import type { ChampionDefinition } from "../src/domain/model";

/** A champion whose attacks do not wait for each other, for tests about something else than time. */
export const withoutAttackTimer = (champion: ChampionDefinition): ChampionDefinition => {
  const stats = { ...champion.stats };
  delete stats.attackSpeedLimits;
  return { ...champion, stats };
};
