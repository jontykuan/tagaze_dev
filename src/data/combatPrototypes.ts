import type { Attributes } from '../domain/character/types';
import type { PartyPosition } from '../domain/mission/types';

/**
 * 戰鬥實體原型規格 (Combat Proxy Master Schema)
 * 格式：2 碼前綴 (CH) + 4 碼角色基準編號 + 1 碼變體序號 = 7 碼 (CHAR(7))
 */
export interface CombatNpcPrototype {
  id: string;                      // 如 'CH50011'
  baseCharId: string | number;     // 4 碼角色基準編號，如 5001 或 '5001'
  variantIndex: number;            // 變體序號 (0: 本體/預設, 1: 遠征委託, 2: 特殊狀態)
  name: string;                    // 角色全名，如 '希魯魯'
  role: string;                    // 戰鬥定位，如 '隨行軍醫'
  position: PartyPosition;         // 推薦或預設站位
  level: number;                   // 固定初始等級
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  attributes: Attributes;          // 固定七維屬性
  equippedSkills: string[];        // 固定戰技列表
  stats?: Record<string, number>;
}

export const SEEDED_COMBAT_PROTOTYPES: CombatNpcPrototype[] = [
  // 1. 希魯魯 (Hiruru) - 變體 1: 隨行醫護委託原型
  {
    id: 'CH50011',
    baseCharId: 5001,
    variantIndex: 1,
    name: '希魯魯',
    role: '隨行醫護',
    position: 'support',
    level: 5,
    hp: 85,
    maxHp: 85,
    mp: 50,
    maxMp: 50,
    attributes: { STR: 10, AGI: 10, VIT: 12, INT: 14, DEX: 10, LUK: 8, SPR: 12 },
    equippedSkills: ['SK30104', 'SK30105']
  },
  // 2. 佛卡 (Foca) - 變體 1: 鍛造大師委託原型
  {
    id: 'CH50051',
    baseCharId: 5005,
    variantIndex: 1,
    name: '佛卡',
    role: '鍛造大師',
    position: 'vanguard',
    level: 8,
    hp: 160,
    maxHp: 160,
    mp: 30,
    maxMp: 30,
    attributes: { STR: 18, AGI: 10, VIT: 16, INT: 8, DEX: 12, LUK: 10, SPR: 10 },
    equippedSkills: ['SK50103', 'SK70301']
  },
  // 3. 波波米勒 (Bobo Miller) - 變體 0: 代打前鋒原型
  {
    id: 'CH10010',
    baseCharId: 1001,
    variantIndex: 0,
    name: '波波米勒',
    role: '代打前鋒 (游擊)',
    position: 'vanguard',
    level: 5,
    hp: 130,
    maxHp: 130,
    mp: 25,
    maxMp: 25,
    attributes: { STR: 10, AGI: 14, VIT: 18, INT: 8, DEX: 16, LUK: 15, SPR: 8 },
    equippedSkills: ['SK10101', 'SK30101', 'SK20101']
  },
  // 4. 安達姆 (Andam) - 變體 0: 狂劍游擊原型
  {
    id: 'CH10020',
    baseCharId: 1002,
    variantIndex: 0,
    name: '安達姆',
    role: '狂劍游擊手',
    position: 'guerrilla',
    level: 6,
    hp: 140,
    maxHp: 140,
    mp: 20,
    maxMp: 20,
    attributes: { STR: 20, AGI: 10, VIT: 16, INT: 5, DEX: 12, LUK: 8, SPR: 8 },
    equippedSkills: ['SK10101', 'SK10102']
  },
  // 5. 帕孚拉底 (Pafuladi) - 變體 0: 戰地救護原型
  {
    id: 'CH10030',
    baseCharId: 1003,
    variantIndex: 0,
    name: '帕孚拉底',
    role: '戰地救護 (兔猻)',
    position: 'support',
    level: 5,
    hp: 110,
    maxHp: 110,
    mp: 60,
    maxMp: 60,
    attributes: { STR: 12, AGI: 10, VIT: 15, INT: 8, DEX: 10, LUK: 10, SPR: 18 },
    equippedSkills: ['SK10001', 'SK10002']
  },
  // 6. 亞德菈 (Adela) - 變體 0: 精準後衛射手原型
  {
    id: 'CH10040',
    baseCharId: 1004,
    variantIndex: 0,
    name: '亞德菈',
    role: '精準後衛射手',
    position: 'rearguard',
    level: 6,
    hp: 95,
    maxHp: 95,
    mp: 40,
    maxMp: 40,
    attributes: { STR: 8, AGI: 12, VIT: 10, INT: 12, DEX: 20, LUK: 14, SPR: 10 },
    equippedSkills: ['SK20101', 'SK10401']
  },
  // 7. 蓋勒烏札 (Gailerwuzha) - 變體 0: 原小隊前鋒原型 (背景失蹤)
  {
    id: 'CH10050',
    baseCharId: 1005,
    variantIndex: 0,
    name: '蓋勒烏札',
    role: '原小隊前鋒 (斷後失蹤)',
    position: 'vanguard',
    level: 8,
    hp: 170,
    maxHp: 170,
    mp: 45,
    maxMp: 45,
    attributes: { STR: 18, AGI: 14, VIT: 18, INT: 10, DEX: 16, LUK: 10, SPR: 10 },
    equippedSkills: ['SK10101', 'SK10102']
  },
  // 8. 泰納 (Teyna) - 變體 1: 沙漠大搜救隨行藥劑師原型
  {
    id: 'CH50071',
    baseCharId: 5007,
    variantIndex: 1,
    name: '泰納',
    role: '隨行藥劑師',
    position: 'rearguard',
    level: 6,
    hp: 95,
    maxHp: 95,
    mp: 65,
    maxMp: 65,
    attributes: { STR: 8, AGI: 10, VIT: 10, INT: 16, DEX: 12, LUK: 10, SPR: 16 },
    equippedSkills: ['SK10401', 'SK30104']
  },
  // 9. 佐咪 (Zomi) - 變體 1: 森林追蹤隨行前鋒原型
  {
    id: 'CH50091',
    baseCharId: 5009,
    variantIndex: 1,
    name: '佐咪',
    role: '憤怒前鋒',
    position: 'vanguard',
    level: 6,
    hp: 145,
    maxHp: 145,
    mp: 30,
    maxMp: 30,
    attributes: { STR: 16, AGI: 12, VIT: 15, INT: 8, DEX: 12, LUK: 10, SPR: 8 },
    equippedSkills: ['SK10101', 'SK20101']
  },
  // 10. 沙奈 (Shanai) - 變體 1: 暗渠護衛後衛原型
  {
    id: 'CH50101',
    baseCharId: 5010,
    variantIndex: 1,
    name: '沙奈',
    role: '貴族後衛',
    position: 'rearguard',
    level: 7,
    hp: 110,
    maxHp: 110,
    mp: 60,
    maxMp: 60,
    attributes: { STR: 10, AGI: 12, VIT: 11, INT: 15, DEX: 13, LUK: 12, SPR: 14 },
    equippedSkills: ['SK10401', 'SK30104']
  },
  // 11. 傑米恩 (Jemien) - 變體 1: 暗渠護衛前鋒原型
  {
    id: 'CH50141',
    baseCharId: 5014,
    variantIndex: 1,
    name: '傑米恩',
    role: '宅邸護衛',
    position: 'vanguard',
    level: 7,
    hp: 155,
    maxHp: 155,
    mp: 25,
    maxMp: 25,
    attributes: { STR: 17, AGI: 11, VIT: 16, INT: 8, DEX: 12, LUK: 9, SPR: 8 },
    equippedSkills: ['SK10101', 'SK20101']
  },
  // 12. 柯門塔 (Kementa) - 變體 1: 黑吃黑隨行游擊原型
  {
    id: 'CH50151',
    baseCharId: 5015,
    variantIndex: 1,
    name: '柯門塔',
    role: '皮皮幫首領',
    position: 'guerrilla',
    level: 8,
    hp: 140,
    maxHp: 140,
    mp: 40,
    maxMp: 40,
    attributes: { STR: 14, AGI: 18, VIT: 12, INT: 10, DEX: 17, LUK: 14, SPR: 9 },
    equippedSkills: ['SK10101', 'SK20101']
  }
];

/**
 * 依據 ID、數字代碼或別名查找戰鬥實體原型
 */
export function findCombatNpcPrototype(idOrKey: string | number): CombatNpcPrototype | undefined {
  if (typeof idOrKey === 'number') {
    return SEEDED_COMBAT_PROTOTYPES.find(p => Number(p.baseCharId) === idOrKey);
  }
  const clean = idOrKey.toLowerCase().trim();
  if (clean === 'hiruru' || clean === 'np05001' || clean === 'np50010' || clean === 'ch50011') {
    return SEEDED_COMBAT_PROTOTYPES.find(p => p.id === 'CH50011');
  }
  if (clean === 'foca' || clean === 'np05005' || clean === 'np50050' || clean === 'ch50051') {
    return SEEDED_COMBAT_PROTOTYPES.find(p => p.id === 'CH50051');
  }
  if (clean === 'teyna' || clean === 'np05007' || clean === 'np50070' || clean === 'ch50071') {
    return SEEDED_COMBAT_PROTOTYPES.find(p => p.id === 'CH50071');
  }
  if (clean === 'zomi' || clean === 'np05009' || clean === 'np50090' || clean === 'ch50091') {
    return SEEDED_COMBAT_PROTOTYPES.find(p => p.id === 'CH50091');
  }
  const direct = SEEDED_COMBAT_PROTOTYPES.find(p =>
    p.id.toLowerCase() === clean ||
    String(p.baseCharId) === clean ||
    p.name === idOrKey
  );
  if (direct) return direct;

  const baseMatch = clean.match(/^[a-z]{2}0?(\d{4})\d?$/);
  if (baseMatch) {
    const baseNum = Number(baseMatch[1]);
    return SEEDED_COMBAT_PROTOTYPES.find(p => Number(p.baseCharId) === baseNum);
  }

  return undefined;
}
