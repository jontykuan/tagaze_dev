import { EntityPrefix, formatEntityId } from './entityId';

const BINDINGS: Record<string, { prefix: EntityPrefix; code: number }> = {
  quest_side_teyna: { prefix: 'Q', code: 10106 }, quest_side_guard: { prefix: 'Q', code: 10107 },
  comm_side_guard_escort: { prefix: 'C', code: 40302 }, comm_side_barbary_heist: { prefix: 'C', code: 40303 },
  comm_side_barbary_duel: { prefix: 'C', code: 40304 }, comm_side_barbary_mansion_escort: { prefix: 'C', code: 40305 },
  item_dawnstar_flower: { prefix: 'I', code: 20021 }, item_teyna_honey_pie: { prefix: 'I', code: 20022 },
  skill_sanai_coin_toss: { prefix: 'S', code: 30101 }, skill_sanai_bonus_double: { prefix: 'S', code: 30102 },
  skill_sanai_super_rich: { prefix: 'S', code: 30103 }
};

export function resolveSidequestNumericId(key: string): { prefix: EntityPrefix; code: number; fullCode: string } | null {
  const entry = BINDINGS[key];
  return entry ? { ...entry, fullCode: formatEntityId(entry.prefix, entry.code) } : null;
}
