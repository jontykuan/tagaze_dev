import {
  SEEDED_MONSTERS,
  type MonsterRace,
  type MonsterElement
} from './monsters';

export type CreatureAllegiance = 'ally' | 'neutral' | 'enemy';
export type CreatureReactionOnAttacked = 'become_hostile' | 'flee' | 'ignore';
export type CreatureRace = MonsterRace | '機關';
export type CreatureElement = MonsterElement;

export interface CreatureDropItem {
  readonly itemId: string;
  readonly weight?: number;
  readonly baseDropRatePermille?: number;
  readonly isSpeciesExclusive?: boolean;
}

export interface CreatureTransitionRules {
  readonly onAttacked?: CreatureReactionOnAttacked;
}

export interface MasterCreature {
  readonly canonicalId: string;
  readonly tokenId?: string;
  readonly id: string;
  readonly name: string;
  readonly allegiance: CreatureAllegiance;
  readonly race: CreatureRace;
  readonly element?: CreatureElement;
  readonly level: number;
  readonly baseHp: number;
  readonly baseAg: number;
  readonly speed: number;
  readonly baseAtk: number;
  readonly regionIds?: string[];
  readonly damageSpectrum?: { S: number; B: number; P: number; M: number };
  readonly defenseSpectrum?: { D: number; MD: number };
  readonly skillProfiles: readonly string[];
  readonly transitionRules?: CreatureTransitionRules;
  readonly corpseHarvestTable?: CreatureDropItem[];
}

// =============================================================
// 1. 友方生物 (Allies: 隨行寵物、護送目標、同行學徒)
// =============================================================
export const SEEDED_ALLIES: MasterCreature[] = [
  {
    canonicalId: 'CR01001',
    id: 'CR01001',
    tokenId: 'token_pet_hound',
    name: '公會獵犬',
    allegiance: 'ally',
    race: '野獸',
    element: 'neutral',
    level: 5,
    baseHp: 120,
    baseAg: 100,
    speed: 110,
    baseAtk: 12,
    skillProfiles: ['SK70202', 'SK80105']
  },
  {
    canonicalId: 'CR01002',
    id: 'CR01002',
    tokenId: 'token_escort_carriage',
    name: '商隊貨車',
    allegiance: 'ally',
    race: '無機物',
    element: 'neutral',
    level: 10,
    baseHp: 500,
    baseAg: 80,
    speed: 50,
    baseAtk: 0,
    skillProfiles: ['SK50103']
  },
  {
    canonicalId: 'CR01003',
    id: 'CR01003',
    tokenId: 'token_herbalist_apprentice',
    name: '採藥學徒',
    allegiance: 'ally',
    race: '人形',
    element: 'neutral',
    level: 3,
    baseHp: 80,
    baseAg: 90,
    speed: 85,
    baseAtk: 5,
    skillProfiles: ['SK30101', 'SK50102']
  }
];

// =============================================================
// 2. 中立生物 (Neutrals: 溫和動物、荒原旅人)
// =============================================================
export const SEEDED_NEUTRALS: MasterCreature[] = [
  {
    canonicalId: 'CR02001',
    id: 'CR02001',
    tokenId: 'token_wild_hare',
    name: '野兔',
    allegiance: 'neutral',
    race: '野獸',
    element: 'neutral',
    level: 1,
    baseHp: 40,
    baseAg: 100,
    speed: 130,
    baseAtk: 4,
    skillProfiles: ['SK80108'],
    transitionRules: { onAttacked: 'flee' },
    corpseHarvestTable: [{ itemId: 'MT31002', weight: 80 }]
  },
  {
    canonicalId: 'CR02002',
    id: 'CR02002',
    tokenId: 'token_wild_ram',
    name: '岩羊',
    allegiance: 'neutral',
    race: '野獸',
    element: 'earth',
    level: 4,
    baseHp: 150,
    baseAg: 100,
    speed: 95,
    baseAtk: 15,
    skillProfiles: ['SK80109'],
    transitionRules: { onAttacked: 'become_hostile' },
    corpseHarvestTable: [{ itemId: 'MT31001', weight: 60 }]
  },
  {
    canonicalId: 'CR02003',
    id: 'CR02003',
    tokenId: 'token_traveling_hermit',
    name: '荒原隱士',
    allegiance: 'neutral',
    race: '人形',
    element: 'wind',
    level: 12,
    baseHp: 300,
    baseAg: 100,
    speed: 105,
    baseAtk: 25,
    skillProfiles: ['SK30105', 'SK70205'],
    transitionRules: { onAttacked: 'become_hostile' }
  }
];

// =============================================================
// 3. 敵方生物 (Hostiles: 映射自既有魔物資料)
// =============================================================
export const SEEDED_HOSTILES: MasterCreature[] = SEEDED_MONSTERS.map((m) => ({
  canonicalId: m.canonicalId ?? m.id,
  id: m.canonicalId ?? m.id,
  tokenId: (m as any).tokenId ?? m.id,
  name: m.name,
  allegiance: 'enemy' as const,
  race: m.race as CreatureRace,
  element: m.element,
  level: m.level,
  baseHp: m.baseHp,
  baseAg: 100,
  speed: Math.max(50, 100 + (m.level * 2)),
  baseAtk: m.baseAtk,
  regionIds: m.regionIds,
  damageSpectrum: m.damageSpectrum,
  defenseSpectrum: m.defenseSpectrum,
  skillProfiles: (m.race === '野獸' || m.race === '昆蟲')
    ? ['SK80105', 'SK80106']
    : (m.race === '無機物' || m.race === '死靈')
      ? ['SK80101']
      : ['SK10102'],
  corpseHarvestTable: m.corpseHarvestTable
}));

// =============================================================
// 4. 大一統生物清冊與查詢
// =============================================================
export const SEEDED_CREATURES: MasterCreature[] = [
  ...SEEDED_ALLIES,
  ...SEEDED_NEUTRALS,
  ...SEEDED_HOSTILES
];

export function findMasterCreature(idOrTokenKey: string): MasterCreature | undefined {
  const direct = SEEDED_CREATURES.find(
    (c) => c.id === idOrTokenKey || c.canonicalId === idOrTokenKey || (c as any).tokenId === idOrTokenKey
  );
  if (direct) return direct;

  const baseKey = idOrTokenKey.replace(/_\d+$/, '');
  return SEEDED_CREATURES.find(
    (c) => c.id.replace(/_\d+$/, '') === baseKey || Boolean((c as any).tokenId && (c as any).tokenId.replace(/_\d+$/, '') === baseKey)
  );
}
