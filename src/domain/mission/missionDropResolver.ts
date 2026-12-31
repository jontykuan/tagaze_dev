import { findMasterMonster, SEEDED_MONSTER_DROPS, type CorpseHarvestEntry } from '../../data/monsters';
import { SEEDED_SKILLS, type MasterSkill } from '../../data/skills';
import { CorpseTokenSpawner } from './corpseTokenSpawner';
import { evaluateCorpseHarvest, type PartyHarvestSkill } from './corpseHarvestConverter';
import { evaluateCarcassDrops, type DropItemEntry } from './carcassDropEvaluator';

export interface HarvestDropItem {
  itemId: string;
  quantity: number;
  source?: 'harvest_corpse' | 'gather_resource';
}

export interface ResolveMissionHarvestDropsArgs {
  defeatedMonsterIds: string[];
  gatheredResourceItemIds: string[];
  partySkillIds: string[];
  rolls?: readonly number[];
  skillsDb?: readonly MasterSkill[];
}

export function extractPartyHarvestSkills(
  skillIds: readonly string[],
  skillsDb: readonly MasterSkill[] = SEEDED_SKILLS
): PartyHarvestSkill[] {
  const idSet = new Set(skillIds);
  const result: PartyHarvestSkill[] = [];
  for (const skill of skillsDb) {
    if (!idSet.has(skill.id)) continue;
    const effects = skill.effects ?? [];
    const tags: string[] = [];
    if (effects.some((e) => e.type === 'harvest_corpse')) tags.push('corpse_harvest');
    if (effects.some((e) => e.type === 'gather_resource')) tags.push('gather_resource');
    if (tags.length > 0) {
      result.push({ id: skill.id, tags });
    }
  }
  return result;
}

export function convertMonsterDropsToEntries(drops: readonly CorpseHarvestEntry[]): DropItemEntry[] {
  return drops.map((entry) => ({
    itemId: entry.itemId,
    baseDropRatePermille: Math.min(1000, Math.max(50, Math.round(entry.weight * 10)))
  }));
}

function deterministicRollPermille(seedKey: string, index: number): number {
  let hash = 2166136261 ^ index;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % 1000;
}

function addDropQuantity(counts: Map<string, number>, itemId: string, qty: number): void {
  if (!itemId || qty <= 0) return;
  counts.set(itemId, (counts.get(itemId) ?? 0) + qty);
}

export function resolveMissionHarvestDrops(args: ResolveMissionHarvestDropsArgs): HarvestDropItem[] {
  const harvestSkills = extractPartyHarvestSkills(args.partySkillIds, args.skillsDb ?? SEEDED_SKILLS);
  const harvestEval = evaluateCorpseHarvest(harvestSkills);
  const hasGatherSkill = harvestSkills.some((s) => s.tags.includes('gather_resource'));
  const corpseCounts = new Map<string, number>();
  const gatherCounts = new Map<string, number>();

  for (let mIdx = 0; mIdx < args.defeatedMonsterIds.length; mIdx++) {
    const monsterId = args.defeatedMonsterIds[mIdx];
    const master = findMasterMonster(monsterId);
    const canonicalId = master?.canonicalId ?? master?.id ?? monsterId;
    CorpseTokenSpawner.spawnCorpse({
      id: monsterId,
      name: master?.name ?? monsterId,
      speciesId: master?.race ?? monsterId,
      corpseLootTableId: canonicalId
    });
    if (!harvestEval.lootAllowed) continue;

    const rawDrops = SEEDED_MONSTER_DROPS.filter((d) => d.monsterCanonicalId === canonicalId);
    if (rawDrops.length === 0) continue;

    const entries = convertMonsterDropsToEntries(rawDrops);
    const rollValues = args.rolls
      ? entries.map((_, i) => args.rolls![i] ?? deterministicRollPermille(canonicalId, mIdx * 31 + i))
      : entries.map((_, i) => deterministicRollPermille(canonicalId, mIdx * 31 + i));

    const droppedIds = evaluateCarcassDrops(entries, 0, rollValues);
    for (const itemId of droppedIds) {
      addDropQuantity(corpseCounts, itemId, 1);
    }
  }

  if (hasGatherSkill) {
    for (const itemId of args.gatheredResourceItemIds) {
      addDropQuantity(gatherCounts, itemId, 1);
    }
  }

  return [
    ...[...corpseCounts.entries()].map(([itemId, quantity]) => ({ itemId, quantity, source: 'harvest_corpse' as const })),
    ...[...gatherCounts.entries()].map(([itemId, quantity]) => ({ itemId, quantity, source: 'gather_resource' as const }))
  ];
}
