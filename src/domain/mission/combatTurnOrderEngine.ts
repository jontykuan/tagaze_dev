export type EntityRole = 'vanguard' | 'rearguard' | 'guerrilla' | 'aider' | 'enemy';
export interface CombatEntity { readonly id: string; readonly speed: number; readonly role: EntityRole; readonly isTargeted?: boolean; readonly slowStacks?: number; }

const DEFAULT_TARGET_ORDER: readonly EntityRole[] = ['vanguard', 'rearguard', 'guerrilla', 'aider'];

export function sortTurnOrder(entities: readonly CombatEntity[]): CombatEntity[] {
  const normal = entities.filter(e => !e.slowStacks || e.slowStacks <= 0).sort((a, b) => b.speed - a.speed);
  const slowed = entities.filter(e => (e.slowStacks || 0) > 0).sort((a, b) => {
    const diff = (a.slowStacks || 0) - (b.slowStacks || 0);
    return diff !== 0 ? diff : b.speed - a.speed;
  });
  return [...normal, ...slowed];
}

export function resolveEnemyDefaultTarget(availableRoles: readonly EntityRole[]): EntityRole | undefined {
  return DEFAULT_TARGET_ORDER.find(role => availableRoles.includes(role));
}

export function markEntityTargeted(entity: CombatEntity): CombatEntity {
  return { ...entity, isTargeted: true };
}
