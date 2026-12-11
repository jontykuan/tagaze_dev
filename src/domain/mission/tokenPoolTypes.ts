export type CanonicalTokenKind =
  | 'blank'
  | 'hostile'
  | 'carcass'
  | 'environment'
  | 'mechanism'
  | 'resource'
  | 'protected';

export interface HostileToken {
  readonly id: string;
  readonly kind: 'hostile';
  readonly name: string;
  readonly hp: number;
  readonly maxHp: number;
  readonly lootTableId?: string;
}

export interface CarcassToken {
  readonly id: string;
  readonly kind: 'carcass';
  readonly name: string;
  readonly originHostileId: string;
  readonly lootTableId?: string;
}

export interface HostileRemovalResult {
  readonly removedHostileId: string;
  readonly spawnedCarcass?: CarcassToken;
}

export function processHostileRemoval(hostile: HostileToken, reason: 'defeated' | 'expelled'): HostileRemovalResult {
  if (reason === 'defeated') {
    return {
      removedHostileId: hostile.id,
      spawnedCarcass: {
        id: `carcass_${hostile.id}`,
        kind: 'carcass',
        name: `${hostile.name}殘骸`,
        originHostileId: hostile.id,
        lootTableId: hostile.lootTableId
      }
    };
  }
  return { removedHostileId: hostile.id };
}
