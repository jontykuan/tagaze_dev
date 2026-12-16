import type { CommissionPhaseDef } from '../../data/commissions';
import type { PoolToken } from '../../domain/pool/types';
import { resolveEnvironmentToken, resolveMonsterToken, resolveResourceToken } from '../../domain/world/tokens';

export function spawnMatrixToPoolTokens(matrix: CommissionPhaseDef['spawnMatrix'], phaseIndex: number): PoolToken[] {
  let idx = 0;
  const uid = (prefix: string) => `${prefix}_p${phaseIndex}_${idx++}`;
  const monsters: PoolToken[] = (matrix.revealedMonsters ?? []).map((k) => resolveMonsterToken(k)).filter((m): m is NonNullable<typeof m> => Boolean(m)).map((m) => ({
    id: uid(m.stringKey), category: 'entity', subType: m.isPreemptive ? 'enemy_initiative' : 'enemy_normal',
    name: m.name, hp: m.maxHp, maxHp: m.maxHp, attackPower: m.derivedStats?.meleeAtk?.max ?? 12,
  }));
  const resources: PoolToken[] = (matrix.revealedResources ?? []).map((k) => resolveResourceToken(k)).filter((r): r is NonNullable<typeof r> => Boolean(r)).map((r) => ({
    id: uid(r.stringKey), category: 'entity', subType: 'revealed_resource', name: r.name,
  }));
  const hazards: PoolToken[] = (matrix.environmentHazards ?? []).map((k) => resolveEnvironmentToken(k)).filter((e): e is NonNullable<typeof e> => Boolean(e)).map((e) => ({
    id: uid(e.stringKey), category: 'environment', subType: 'env_negative', name: e.name,
  }));
  const blanks: PoolToken[] = (matrix.blankTokens ?? []).flatMap((b) =>
    Array.from({ length: b.count }, (): PoolToken => ({ id: uid(`blank_${b.revealedKind}`), category: 'environment', subType: 'whiteboard', name: '未揭露目標' }))
  );
  return [...monsters, ...resources, ...hazards, ...blanks];
}
