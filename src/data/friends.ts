/**
 * Mock Players and Friends Master Seed Data
 */
export interface MasterFriend {
  id: string;
  canonicalId?: string;
  slug?: string;
  name: string;
  race: string;
  origin: string;
  role: string;
  level: number;
  preferredPositions: Array<'vanguard' | 'guerrilla' | 'aider' | 'rearguard'>;
  stats: {
    str: number;
    dex: number;
    int: number;
    vit: number;
    spr: number;
    luk: number;
    agi?: number;
  };
  equippedSkills: string[];
  bondLevel: number;
  bondExp: number;
  greeting: string;
  avatarInitials: string;
  isMockPlayer?: boolean;
  friendType?: 'COMPANION' | 'MOCK_PLAYER';
  status?: 'active' | 'on_journey' | 'missing';
}

export const SEEDED_FRIENDS: MasterFriend[] = [
  {
    id: 'CH000000000000000101',
    canonicalId: 'CH000000000000000101',
    slug: 'companion_bobo_miller',
    name: '波波米勒',
    race: '侏儒',
    origin: '平民',
    role: '代打前鋒 (游擊)',
    level: 5,
    preferredPositions: ['vanguard', 'guerrilla'],
    stats: { str: 10, dex: 16, int: 8, vit: 18, spr: 8, luk: 15 },
    equippedSkills: ['SK10101', 'SK30101', 'SK20101'],
    bondLevel: 1,
    bondExp: 0,
    greeting: '「痛痛痛……我明明是游擊手，為什麼要我頂在前面挨野豬撞啊！」',
    avatarInitials: '波',
    friendType: 'COMPANION',
    status: 'active'
  },
  {
    id: 'CH000000000000000102',
    canonicalId: 'CH000000000000000102',
    slug: 'companion_andam',
    name: '安達姆',
    race: '高原人',
    origin: '流民',
    role: '狂劍游擊手',
    level: 6,
    preferredPositions: ['guerrilla'],
    stats: { str: 20, dex: 12, int: 5, vit: 16, spr: 8, luk: 8 },
    equippedSkills: ['SK10101', 'SK10102'],
    bondLevel: 1,
    bondExp: 0,
    greeting: '「少廢話！要是蓋勒烏札還在，哪輪得到魔物撒野……」',
    avatarInitials: '安',
    friendType: 'COMPANION',
    status: 'active'
  },
  {
    id: 'CH000000000000000103',
    canonicalId: 'CH000000000000000103',
    slug: 'companion_pafuladi',
    name: '帕孚拉底',
    race: '化獸人',
    origin: '平民',
    role: '戰地救護 (兔猻)',
    level: 5,
    preferredPositions: ['aider'],
    stats: { str: 12, dex: 10, int: 8, vit: 15, spr: 18, luk: 10 },
    equippedSkills: ['SK10001', 'SK10002'],
    bondLevel: 1,
    bondExp: 0,
    greeting: '「真麻煩……別亂動，傷口裂開又要重新包紮了。」',
    avatarInitials: '帕',
    friendType: 'COMPANION',
    status: 'active'
  },
  {
    id: 'CH000000000000000104',
    canonicalId: 'CH000000000000000104',
    slug: 'companion_adela',
    name: '亞德菈',
    race: '純血人類',
    origin: '貴族',
    role: '精準後衛射手',
    level: 6,
    preferredPositions: ['rearguard'],
    stats: { str: 8, dex: 20, int: 12, vit: 10, spr: 10, luk: 14 },
    equippedSkills: ['SK20101', 'SK10401'],
    bondLevel: 1,
    bondExp: 0,
    greeting: '「保持冷靜。缺少前鋒的陣型破綻太大，我們需要合適的同伴。」',
    avatarInitials: '亞',
    friendType: 'COMPANION',
    status: 'active'
  },
];


/**
 * 背景失蹤成員：蓋勒烏札 (Gailerwuzha)
 * 已指派全域 Snowflake ID: CH000000000000000105
 * 作為關鍵主線尋人目標與核心懸念實體，預留未來主線回歸掛載
 */
export const GAILERWUZHA_COMPANION: MasterFriend = {
  id: 'CH000000000000000105',
  canonicalId: 'CH000000000000000105',
  slug: 'companion_gailerwuzha',
  name: '蓋勒烏札',
  race: '半精靈',
  origin: '流民',
  role: '原小隊前鋒 (斷後失蹤)',
  level: 8,
  preferredPositions: ['vanguard'],
  stats: { str: 18, dex: 16, int: 10, vit: 18, spr: 10, luk: 10, agi: 14 },
  equippedSkills: ['SK10101', 'SK10102'],
  bondLevel: 0,
  bondExp: 0,
  greeting: '「……」',
  avatarInitials: '蓋',
  friendType: 'COMPANION',
  status: 'missing'
};

export function findMasterFriend(idOrSlug: string): MasterFriend | undefined {
  if (idOrSlug === GAILERWUZHA_COMPANION.id || idOrSlug === GAILERWUZHA_COMPANION.canonicalId || idOrSlug === GAILERWUZHA_COMPANION.slug) {
    return GAILERWUZHA_COMPANION;
  }
  return SEEDED_FRIENDS.find(f => f.id === idOrSlug || f.canonicalId === idOrSlug || f.slug === idOrSlug);
}
