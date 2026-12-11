export interface CombatantSnapshot {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  attributes: Record<string, number>;
  equippedSkills: string[];
}

export function toCombatantSnapshot(source: any): CombatantSnapshot {
  return {
    id: source.id,
    name: source.name || source.playerName || '',
    level: source.level || 1,
    hp: source.hp ?? source.currentHp ?? 100,
    maxHp: source.maxHp ?? 100,
    sp: source.sp ?? source.currentSp ?? 50,
    maxSp: source.maxSp ?? 50,
    attributes: source.attributes || {},
    equippedSkills: Array.isArray(source.equippedSkills) ? [...source.equippedSkills] : []
  };
}
