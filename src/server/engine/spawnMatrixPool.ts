import type { CommissionPhaseDef } from '../../data/commissions';
import { findMasterMonster } from '../../data/monsters';
import type { PoolToken } from '../../domain/pool/types';
import { resolveEnvironmentToken, resolveMonsterToken, resolveResourceToken } from '../../domain/world/tokens';

const RESOURCE_KEY_TO_ITEM_ID: Record<string, string> = {
  res_wood: 'MT21001',
  res_stone: 'MT11002',
  res_dawnstar_tears: 'MT21004',
  res_iron_ore: 'MT11001',
  res_scrap_iron: 'MT11005',
  res_hardwood: 'MT21007',
  res_sand_crystal: 'MT11003'
};

export function spawnMatrixToPoolTokens(matrix: CommissionPhaseDef['spawnMatrix'], phaseIndex: number): PoolToken[] {
  let idx = 0;
  const uid = (prefix: string) => `${prefix}_p${phaseIndex}_${idx++}`;
  const monsters: PoolToken[] = (matrix.revealedMonsters ?? [])
    .map((k) => ({ key: k, token: resolveMonsterToken(k) }))
    .filter((entry): entry is { key: string; token: NonNullable<typeof entry.token> } => Boolean(entry.token))
    .map(({ key, token: m }) => {
      const master = findMasterMonster(key) ?? findMasterMonster(m.stringKey);
      return {
        id: uid(m.stringKey),
        category: 'entity',
        subType: m.isPreemptive ? 'enemy_initiative' : 'enemy_normal',
        name: m.name,
        hp: m.maxHp,
        maxHp: m.maxHp,
        attackPower: m.derivedStats?.meleeAtk?.max ?? 12,
        monsterCanonicalId: master?.canonicalId ?? master?.id,
        speciesId: master?.race ?? m.stringKey
      };
    });
  const resources: PoolToken[] = (matrix.revealedResources ?? [])
    .map((k) => ({ key: k, token: resolveResourceToken(k) }))
    .filter((entry): entry is { key: string; token: NonNullable<typeof entry.token> } => Boolean(entry.token))
    .map(({ key, token: r }) => ({
      id: uid(r.stringKey),
      category: 'entity',
      subType: 'revealed_resource',
      name: r.name,
      resourceItemId: r.itemKey ?? RESOURCE_KEY_TO_ITEM_ID[r.stringKey] ?? RESOURCE_KEY_TO_ITEM_ID[key]
    }));
  const hazards: PoolToken[] = (matrix.environmentHazards ?? [])
    .map((k) => resolveEnvironmentToken(k))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .map((e) => ({
      id: uid(e.stringKey),
      category: 'environment',
      subType: 'env_negative',
      name: e.name
    }));
  const blanks: PoolToken[] = (matrix.blankTokens ?? []).flatMap((b) =>
    Array.from({ length: b.count }, (): PoolToken => ({
      id: uid(`blank_${b.revealedKind}`),
      category: 'environment',
      subType: 'whiteboard',
      name: '未揭露目標'
    }))
  );
  return [...monsters, ...resources, ...hazards, ...blanks];
}
