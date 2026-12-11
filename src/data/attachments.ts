/**
 * Unified Attachment Master Registry (ECS Attachment System)
 * Single source of truth for all battlefield attachments across entities, environments, skills, and consumables.
 * Reference: docs/context/04_attachment_ecs_system.md & .mnb/STANDARDS.md
 */

export type AttachmentPolarity = 'buff' | 'debuff' | 'neutral';
export type AttachmentCategory = 'status' | 'mental' | 'physical' | 'elemental' | 'tactical';

export type AttachmentCode =
  | 'AT10001' | 'AT10002' | 'AT10003' | 'AT10004' | 'AT10005' | 'AT10006' | 'AT10007' | 'AT10008' | 'AT10009' | 'AT10010' | 'AT10011' | 'AT10012'
  | 'AT20001' | 'AT20002' | 'AT20003' | 'AT20004' | 'AT20005' | 'AT20006' | 'AT20007' | 'AT20008' | 'AT20009' | 'AT20010' | 'AT20011' | 'AT20012' | 'AT20013' | 'AT20014' | 'AT20015' | 'AT20016'
  | 'AT30001' | 'AT30002' | 'AT30003' | 'AT30004' | 'AT30005';

export type CanonicalAttachmentId =
  | AttachmentCode
  // --- 1. Negative Attachments (Debuffs) ---
  | 'stun'          // 暈眩: 跳過技能發動
  | 'freeze'        // 冰凍: 技能 AG 消耗遞增，受風屬性傷害 +30%
  | 'sleep'         // 睡眠: 跳過技能，受傷即醒
  | 'silence'       // 沉默: 無法發動消耗 MP 之技能
  | 'paralysis'     // 麻痺: 可用行動值 (AG) 上限 -30%
  | 'confusion'     // 混亂: 技能 AG 消耗隨機增減
  | 'darkness'      // 黑暗: 命中/暴擊/探明率降低，永久存在直至驅散
  | 'vulnerable'    // 脆弱: 承受傷害 +25%
  | 'slow'          // 遲緩: 強制移至行動序最後位
  | 'poison'        // 中毒: 每 Tick 扣除百分比 HP
  | 'decay'         // 腐蝕: 持續期間 HP 上限降低 10% * 層數
  | 'taunt'         // 嘲諷: 強制目標優先攻擊嘲諷來源
  | 'curse'         // 詛咒: 抵銷下一次掛載之正面狀態
  | 'doom'          // 厄運: 累積 4 層引爆隨機非厄運負面狀態
  | 'bleed'         // 流血: 物理受擊追加傷害，受治療時減層
  | 'burn'          // 灼燒: 受到傷害增加 5%，持續火傷
  // --- 2. Positive Attachments (Buffs) ---
  | 'bless'         // 祝福: 抵銷下一次掛載之負面狀態
  | 'prayer'        // 祈禱: 累積 7 層引爆轉化為 3 個正面狀態
  | 'haste'         // 迅捷: 技能 AG 佔用減少
  | 'focus'         // 專注: 命中/探明成功率提升，判定時消耗
  | 'wisdom'        // 睿智: MP 消耗降低 10%
  | 'barrier'       // 護盾 (盾值): 優先吸收等量傷害
  | 'regen'         // 再生: 每 Tick 結束時恢復 10% 最大 HP
  | 'meditation'    // 冥想: 每 Tick 結束時恢復 15 點 MP
  | 'fortress'      // 鐵壁: 承受傷害 -20%，攔截先攻額外產出 [忍耐]
  | 'frenzy'        // 狂暴: 造成與承受傷害提升 30%
  | 'stealth'       // 隱蔽/匿蹤: 無法被單體選中，作業免疫干擾
  | 'insight'       // 洞悉: 偵查行動影響標記數量 +1
  // --- 3. Tactical & Mechanism Attachments ---
  | 'preemptive'    // 先攻: 時間帶開始時先行發動傷害
  | 'locked_on'     // 鎖定: 鎖定弱點，技能必定命中且穿透護盾
  | 'controlled'    // 受控: 魔物已受干涉，無法干擾隊友作業
  | 'countered'     // 已應對: 在應對輪次受到我方攻擊或控制，失去反撲撲擊作業隊員之資格
  | 'pursuing';     // 追擊: 敵方自我附加之追獵特性，階段切換時 100% 留存跨段

export interface MasterAttachment {
  id: CanonicalAttachmentId;
  slug?: string;
  canonicalId?: string;
  name: string;                   // 終端標準標籤，例如 [減速]、[護盾]
  polarity: AttachmentPolarity;
  category: AttachmentCategory;
  maxStacks: number;              // 最大堆疊層數 (多數為 1，中毒/流血/黑暗等可多層)
  defaultDurationTicks: number;   // 預設持續時間帶數 (0 代表直到觸發或被淨化)
  description: string;
}

export const ATTACHMENT_DEFINITIONS: MasterAttachment[] = [
  // Negative
  {
    id: 'AT20001',
    slug: 'stun',
    canonicalId: 'AT20001',
    name: '[暈眩]',
    polarity: 'debuff',
    category: 'status',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '重度震盪失衡，跳過當前時間帶主動技能發動。'
  },
  {
    id: 'AT20002',
    slug: 'freeze',
    canonicalId: 'AT20002',
    name: '[冰凍]',
    polarity: 'debuff',
    category: 'elemental',
    maxStacks: 5,
    defaultDurationTicks: 0,
    description: '刺骨極寒封凍，效果時間內技能 AG 消耗 +3%，且每施放一個技能，下一個技能 AG 消耗追加 +3%；每個時間帶結算降低 1 層；受到風屬性傷害增加 30%。'
  },
  {
    id: 'AT20003',
    slug: 'sleep',
    canonicalId: 'AT20003',
    name: '[睡眠]',
    polarity: 'debuff',
    category: 'mental',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '陷入昏睡沉眠，跳過主動技能；受到任何傷害時立即解除。'
  },
  {
    id: 'AT20004',
    slug: 'silence',
    canonicalId: 'AT20004',
    name: '[沉默]',
    polarity: 'debuff',
    category: 'mental',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '聲帶與魔力回路受抑，無法發動消耗 MP 的魔法與神職技能。'
  },
  {
    id: 'AT20005',
    slug: 'paralysis',
    canonicalId: 'AT20005',
    name: '[麻痺]',
    polarity: 'debuff',
    category: 'physical',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '神經麻木痙攣，當前時間帶可用行動值 (AG) 上限降低 30%。'
  },
  {
    id: 'AT20006',
    slug: 'confusion',
    canonicalId: 'AT20006',
    name: '[混亂]',
    polarity: 'debuff',
    category: 'mental',
    maxStacks: 5,
    defaultDurationTicks: 1,
    description: '神智受擾雜念紛飛，施放技能時以「層數 * 5%」之數值隨機增減該技能之 AG 消耗。'
  },
  {
    id: 'AT20007',
    slug: 'darkness',
    canonicalId: 'AT20007',
    name: '[黑暗]',
    polarity: 'debuff',
    category: 'elemental',
    maxStacks: 5,
    defaultDurationTicks: 0,
    description: '視野受阻盲蔽，命中率、暴擊率與偵查揭開率下降 5%，可疊加；永久存在直至被驅散。'
  },
  {
    id: 'AT20008',
    slug: 'vulnerable',
    canonicalId: 'AT20008',
    name: '[脆弱]',
    polarity: 'debuff',
    category: 'physical',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '護甲破口防禦失守，承受之所有傷害提升 25%。'
  },
  {
    id: 'AT20009',
    slug: 'slow',
    canonicalId: 'AT20009',
    name: '[遲緩]',
    polarity: 'debuff',
    category: 'status',
    maxStacks: 5,
    defaultDurationTicks: 2,
    description: '泥濘重負身形滯礙，強制被排至行動順序之最後位；若場上有多個單位處於遲緩狀態，層數較高者順序在更後方。'
  },
  {
    id: 'AT20010',
    slug: 'poison',
    canonicalId: 'AT20010',
    name: '[中毒]',
    polarity: 'debuff',
    category: 'elemental',
    maxStacks: 5,
    defaultDurationTicks: 3,
    description: '毒素滲入經絡，每時間帶結算扣除最大生命 1% * 層數，結算後層數減 1。'
  },
  {
    id: 'AT20011',
    slug: 'decay',
    canonicalId: 'AT20011',
    name: '[腐蝕]',
    polarity: 'debuff',
    category: 'elemental',
    maxStacks: 3,
    defaultDurationTicks: 2,
    description: '強酸腐蝕肉體，持續期間個人 HP 上限降低 10% * 層數，重複獲得刷新持續時間。'
  },
  {
    id: 'AT20012',
    slug: 'taunt',
    canonicalId: 'AT20012',
    name: '[嘲諷]',
    polarity: 'debuff',
    category: 'tactical',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '仇恨牽引心神受制，附加於受嘲諷者身上，使其在發動單體行動時必須優先鎖定嘲諷來源為目標。'
  },
  {
    id: 'AT20013',
    slug: 'curse',
    canonicalId: 'AT20013',
    name: '[詛咒]',
    polarity: 'debuff',
    category: 'mental',
    maxStacks: 5,
    defaultDurationTicks: 0,
    description: '冥冥厄咒纏身，抵銷 1 次之後獲得的正面狀態；無正面狀態時永久保留並可疊加。'
  },
  {
    id: 'AT20014',
    slug: 'doom',
    canonicalId: 'AT20014',
    name: '[厄運]',
    polarity: 'debuff',
    category: 'mental',
    maxStacks: 4,
    defaultDurationTicks: 0,
    description: '凶險災厄積累，滿 4 層時當場引爆為 1 個隨機負面狀態（包含行動阻斷類、生存威脅類與詛咒，但不包含厄運本身），隨後層數歸零。'
  },
  {
    id: 'AT20015',
    slug: 'bleed',
    canonicalId: 'AT20015',
    name: '[流血]',
    polarity: 'debuff',
    category: 'physical',
    maxStacks: 5,
    defaultDurationTicks: 0,
    description: '創口撕裂，每時間帶結算損失當前 HP 1% * 層數；受到任何 HP 恢復效果時扣減 1 層。'
  },
  {
    id: 'AT20016',
    slug: 'burn',
    canonicalId: 'AT20016',
    name: '[灼燒]',
    polarity: 'debuff',
    category: 'elemental',
    maxStacks: 3,
    defaultDurationTicks: 2,
    description: '烈焰焚灼，每層使受到之傷害增加 5%；若連續 2 個時間帶未獲得新層數刷新則自動消散。'
  },

  // Positive
  {
    id: 'AT10001',
    slug: 'bless',
    canonicalId: 'AT10001',
    name: '[祝福]',
    polarity: 'buff',
    category: 'mental',
    maxStacks: 5,
    defaultDurationTicks: 0,
    description: '聖光庇佑，抵銷 1 次之後獲得的負面狀態；無負面狀態時永久保留並可疊加。'
  },
  {
    id: 'AT10002',
    slug: 'prayer',
    canonicalId: 'AT10002',
    name: '[祈禱]',
    polarity: 'buff',
    category: 'mental',
    maxStacks: 7,
    defaultDurationTicks: 0,
    description: '神聖祈願聚力，滿 7 層時當場引爆隨機轉化為 3 個正面增益（包含防護救助類與行動增益類，但不包含祈禱、狂暴與隱蔽），隨後層數清零。'
  },
  {
    id: 'AT10003',
    slug: 'haste',
    canonicalId: 'AT10003',
    name: '[迅捷]',
    polarity: 'buff',
    category: 'status',
    maxStacks: 3,
    defaultDurationTicks: 2,
    description: '氣流環繞身手敏捷，所有技能的 AG 佔用量每層減少 5%。'
  },
  {
    id: 'AT10004',
    slug: 'focus',
    canonicalId: 'AT10004',
    name: '[專注]',
    polarity: 'buff',
    category: 'mental',
    maxStacks: 5,
    defaultDurationTicks: 0,
    description: '聚精會神屏氣凝息，技能命中率與偵查成功率 +3%，進行技能檢定判定時一次性扣減消耗。'
  },
  {
    id: 'AT10005',
    slug: 'wisdom',
    canonicalId: 'AT10005',
    name: '[睿智]',
    polarity: 'buff',
    category: 'mental',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '以太回路通暢，技能 MP 消耗降低 10%。'
  },
  {
    id: 'AT10006',
    slug: 'barrier',
    canonicalId: 'AT10006',
    name: '[魔法盾]',
    polarity: 'buff',
    category: 'status',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '以太防護力場，抵銷 1 次受到的魔法傷害（若為多段連擊僅抵銷第 1 擊）；時間帶結束時消散。'
  },
  {
    id: 'AT10007',
    slug: 'regen',
    canonicalId: 'AT10007',
    name: '[再生]',
    polarity: 'buff',
    category: 'status',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '生機盎然血肉重塑，每個時間帶結束時自動恢復 10% 最大生命值。'
  },
  {
    id: 'AT10008',
    slug: 'meditation',
    canonicalId: 'AT10008',
    name: '[冥想]',
    polarity: 'buff',
    category: 'mental',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '心神合一吐納歸元，每個時間帶結束時自動恢復 15 點 MP。'
  },
  {
    id: 'AT10009',
    slug: 'fortress',
    canonicalId: 'AT10009',
    name: '[鐵壁]',
    polarity: 'buff',
    category: 'physical',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '身如重壘堅不可摧，承受傷害減少 20%，前鋒吸收先攻傷害時額外產出 1 枚 [忍耐] 標記。'
  },
  {
    id: 'AT10010',
    slug: 'frenzy',
    canonicalId: 'AT10010',
    name: '[狂暴]',
    polarity: 'buff',
    category: 'mental',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '熱血沸騰殺戮本能，造成與承受的傷害同步提升 30%。'
  },
  {
    id: 'AT10011',
    slug: 'stealth',
    canonicalId: 'AT10011',
    name: '[隱蔽]',
    polarity: 'buff',
    category: 'status',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '遁入陰影匿蹤隱蔽，無法被單體技能選中，作業行動時免疫 1 次魔物撲擊。'
  },
  {
    id: 'AT10012',
    slug: 'insight',
    canonicalId: 'AT10012',
    name: '[洞悉]',
    polarity: 'buff',
    category: 'mental',
    maxStacks: 1,
    defaultDurationTicks: 2,
    description: '靈視入微洞悉虛妄，偵查行動時揭開或影響的標記數量 +1。'
  },

  // Tactical
  {
    id: 'AT30001',
    slug: 'preemptive',
    canonicalId: 'AT30001',
    name: '[先攻]',
    polarity: 'neutral',
    category: 'tactical',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '佔據先機蓄勢待發，時間帶開始時先行發動 1 次先攻突襲傷害。'
  },
  {
    id: 'AT30002',
    slug: 'locked_on',
    canonicalId: 'AT30002',
    name: '[鎖定]',
    polarity: 'neutral',
    category: 'tactical',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '鎖定核心弱點，對該目標發動之技能攻擊必定命中。'
  },
  {
    id: 'AT30003',
    slug: 'controlled',
    canonicalId: 'AT30003',
    name: '[受控]',
    polarity: 'neutral',
    category: 'tactical',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '已受我方戰術壓制與牽制，無法對隊友的作業採集產生干擾。'
  },
  {
    id: 'AT30004',
    slug: 'countered',
    canonicalId: 'AT30004',
    name: '[已應對]',
    polarity: 'neutral',
    category: 'tactical',
    maxStacks: 1,
    defaultDurationTicks: 1,
    description: '在應對輪次中受到我方戰技傷害或打擊，失去在後續作業輪次中反撲撲擊作業隊員的資格。'
  },
  {
    id: 'AT30005',
    slug: 'pursuing',
    canonicalId: 'AT30005',
    name: '[追擊]',
    polarity: 'neutral',
    category: 'tactical',
    maxStacks: 1,
    defaultDurationTicks: 0,
    description: '魔物緊咬目標不放之本能特性。階段切換時無視清場規則，100% 留存並跨入下一階段。'
  }
];

export const MASTER_ATTACHMENTS: MasterAttachment[] = ATTACHMENT_DEFINITIONS;

export function getAttachment(id: CanonicalAttachmentId | string): MasterAttachment | undefined {
  return ATTACHMENT_DEFINITIONS.find((a) => a.id === id || (a as any).slug === id || (a as any).canonicalId === id);
}
