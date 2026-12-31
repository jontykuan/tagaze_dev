import { evaluateTeynaHerbReward } from '../quest/teynaHerbReward';
import { applyRebirthToCharacter } from '../character/rebirth';
import { evaluateQuinbyCloakClue } from '../quest/quinbyCloakClue';
import { evaluateGermienDuelResult } from '../quest/germienDuelSettlement';

export interface StoryChoiceContext {
  currentActId: string;
  completedActs: string[];
  currentNodeIndex?: number;
}

export interface StoryChoiceResult {
  applied: boolean;
  message: string;
  error?: string;
  nextActId?: string;
  nextNodeIndex?: number;
  completedActIds?: string[];
  sendMailId?: string;
  logCategory?: 'story' | 'action' | 'menu';
}

function formatShortage(items: Array<{ name: string; required: number; current: number }>): string {
  const shortages = items
    .filter((i) => i.current < i.required)
    .map((i) => `[${i.name}] 尚缺 ${i.required - i.current}`);
  return shortages.length > 0 ? `[任務] 素材不足：${shortages.join(', ')}` : '';
}

function getEntryId(entry: unknown): string | undefined {
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry === 'object') {
    const obj = entry as { itemId?: string; id?: string };
    return obj.itemId ?? obj.id;
  }
  return undefined;
}

function getItemQty(character: any, itemId: string): number {
  const inv: unknown[] = Array.isArray(character?.inventory) ? character.inventory : [];
  let total = 0;
  for (const entry of inv) {
    if (getEntryId(entry) === itemId) {
      if (typeof entry === 'string') total += 1;
      else total += (entry as { quantity?: number }).quantity ?? 1;
    }
  }
  return total;
}

function hasItem(character: any, itemId: string): boolean {
  return getItemQty(character, itemId) > 0;
}

function grantItem(character: any, itemId: string, qty: number = 1): void {
  if (!Array.isArray(character.inventory)) character.inventory = [];
  const existing = character.inventory.find(
    (e: unknown) => e && typeof e === 'object' && ((e as any).itemId === itemId || (e as any).id === itemId)
  );
  if (existing) {
    existing.quantity = (existing.quantity ?? 1) + qty;
  } else {
    character.inventory.push({ itemId, quantity: qty });
  }
}

function removeItemQty(character: any, itemId: string, count: number = 1): boolean {
  if (!Array.isArray(character.inventory) || getItemQty(character, itemId) < count) return false;
  let remaining = count;
  const next: unknown[] = [];
  for (const entry of character.inventory) {
    if (remaining > 0 && getEntryId(entry) === itemId) {
      if (typeof entry === 'string') {
        remaining -= 1;
        continue;
      }
      const q = (entry as { quantity?: number }).quantity ?? 1;
      if (q <= remaining) {
        remaining -= q;
        continue;
      }
      (entry as { quantity: number }).quantity = q - remaining;
      remaining = 0;
    }
    next.push(entry);
  }
  character.inventory = next;
  return true;
}

function learnSkill(character: any, skillId: string): void {
  if (!Array.isArray(character.learnedSkills)) character.learnedSkills = [];
  if (!character.learnedSkills.includes(skillId)) {
    character.learnedSkills.push(skillId);
  }
  if (!character.skills || Array.isArray(character.skills)) {
    const arr = Array.isArray(character.skills) ? character.skills : [];
    const map: Record<string, number> = {};
    for (const s of arr) map[s] = 1;
    character.skills = map;
  }
  character.skills[skillId] = character.skills[skillId] ?? 1;
}

const TRACK_MAP: Record<string, { type: 'skill' | 'item'; id: string; silver: number; exp: number; rep: number }> = {
  ql20108_track_a_skill_disassemble: { type: 'skill', id: 'SK40206', silver: 250, exp: 150, rep: 3 },
  ql20108_track_a_skill_beast: { type: 'skill', id: 'SK10208', silver: 250, exp: 150, rep: 3 },
  ql20108_track_b_blueprint_goggles: { type: 'item', id: 'MT81004', silver: 250, exp: 150, rep: 3 },
  ql20109_track_a_skill_herb: { type: 'skill', id: 'SK60002', silver: 250, exp: 150, rep: 3 },
  ql20109_track_a_skill_fieldprep: { type: 'skill', id: 'SK30206', silver: 250, exp: 150, rep: 3 },
  ql20109_track_a_skill_flame: { type: 'skill', id: 'SK10213', silver: 250, exp: 150, rep: 3 },
  ql20109_track_b_blueprint_pouch: { type: 'item', id: 'MT81005', silver: 250, exp: 150, rep: 3 },
  ql20110_track_a_skill_heavyfoot: { type: 'skill', id: 'SK60003', silver: 250, exp: 150, rep: 3 },
  ql20110_track_a_skill_repair: { type: 'skill', id: 'SK50208', silver: 250, exp: 150, rep: 3 },
  ql20110_track_a_skill_breakershell: { type: 'skill', id: 'SK50209', silver: 250, exp: 150, rep: 3 },
  ql20110_track_b_blueprint_belt: { type: 'item', id: 'MT81006', silver: 250, exp: 150, rep: 3 },
  ql20111_track_a_skill_requiem: { type: 'skill', id: 'SK70208', silver: 250, exp: 150, rep: 3 },
  ql20111_track_b_blueprint_bell: { type: 'item', id: 'MT81007', silver: 250, exp: 150, rep: 3 },
  ql20112_track_a_skill_dualwield: { type: 'skill', id: 'SK60001', silver: 350, exp: 200, rep: 4 },
  ql20112_track_a_skill_hammer: { type: 'skill', id: 'SK50207', silver: 350, exp: 200, rep: 4 },
  ql20112_track_b_blueprint_hammer: { type: 'item', id: 'MT81002', silver: 350, exp: 200, rep: 4 },
  ql20112_track_b_blueprint_dagger: { type: 'item', id: 'MT81003', silver: 350, exp: 200, rep: 4 },
  ql20113_track_a_skill_guard: { type: 'skill', id: 'SK20208', silver: 300, exp: 180, rep: 4 },
  ql20113_track_a_skill_scale: { type: 'skill', id: 'SK10209', silver: 300, exp: 180, rep: 4 },
  ql20113_track_b_blueprint_cloak: { type: 'item', id: 'MT81008', silver: 300, exp: 180, rep: 4 },
  ql20114_track_a_skill_reap: { type: 'skill', id: 'SK10210', silver: 300, exp: 180, rep: 4 },
  ql20114_track_b_blueprint_bracer: { type: 'item', id: 'MT81009', silver: 300, exp: 180, rep: 4 },
  ql20115_track_a_skill_spear: { type: 'skill', id: 'SK10211', silver: 400, exp: 250, rep: 5 },
  ql20115_track_a_skill_palm: { type: 'skill', id: 'SK10212', silver: 400, exp: 250, rep: 5 },
  ql20115_track_b_blueprint_shield: { type: 'item', id: 'MT81010', silver: 400, exp: 250, rep: 5 },
  ql20116_track_a_skill_shadow: { type: 'skill', id: 'SK10214', silver: 400, exp: 250, rep: 5 },
  ql20116_track_a_skill_intuition: { type: 'skill', id: 'SK60004', silver: 400, exp: 250, rep: 5 },
  ql20116_track_b_blueprint_mask: { type: 'item', id: 'MT81011', silver: 400, exp: 250, rep: 5 },
  ql20117_track_a_skill_smashmech: { type: 'skill', id: 'SK50210', silver: 400, exp: 250, rep: 5 },
  ql20117_track_b_blueprint_ring: { type: 'item', id: 'MT81012', silver: 400, exp: 250, rep: 5 },
  ql20118_track_a_skill_burst: { type: 'skill', id: 'SK70209', silver: 400, exp: 250, rep: 5 },
  ql20118_track_a_skill_conserve: { type: 'skill', id: 'SK60005', silver: 400, exp: 250, rep: 5 },
  ql20118_track_b_blueprint_robe: { type: 'item', id: 'MT81013', silver: 400, exp: 250, rep: 5 }
};

export interface StoryChoiceMaterialRequirement {
  itemId: string;
  requiredQty: number;
}

const STORY_CHOICE_MATERIAL_REQUIREMENTS: Record<string, readonly StoryChoiceMaterialRequirement[]> = {
  deliver_couple_materials: [
    { itemId: 'MT31005', requiredQty: 10 },
    { itemId: 'MT11004', requiredQty: 10 },
    { itemId: 'MT41005', requiredQty: 6 }
  ],
  foca_craft_bandolier: [
    { itemId: 'MT31005', requiredQty: 10 },
    { itemId: 'MT11004', requiredQty: 10 },
    { itemId: 'MT41005', requiredQty: 5 }
  ],
  deliver_foca_ore_materials: [
    { itemId: 'MT11001', requiredQty: 12 },
    { itemId: 'MT11004', requiredQty: 12 }
  ],
  deliver_foca_food_materials: [
    { itemId: 'MT31006', requiredQty: 12 },
    { itemId: 'MT21011', requiredQty: 12 }
  ],
  teyna_herb_repeat_handin: [
    { itemId: 'MT21004', requiredQty: 5 }
  ]
};

export function getStoryChoiceMaterialRequirements(actionValue: string): readonly StoryChoiceMaterialRequirement[] {
  return STORY_CHOICE_MATERIAL_REQUIREMENTS[actionValue] ?? [];
}

export function resolveStoryChoiceSkillId(actionValue: string): string | undefined {
  const track = TRACK_MAP[actionValue];
  if (track?.type === 'skill') return track.id;
  return undefined;
}

/**
 * Pure domain executor for all story node `actionValue` choices across `storyActs`.
 */
export function executeStoryChoice(
  actionValue: string,
  character: any,
  ctx: StoryChoiceContext
): StoryChoiceResult {
  if (character && !character.flags) character.flags = {};

  if (actionValue === 'borrow_strange_knife') {
    if ((character.silver || 0) >= 2000) {
      character.silver -= 2000;
      character.flags.foca_knife_deposit_paid = true;
      grantItem(character, 'WP02901', 1);
      return {
        applied: true,
        message: '交付 2,000 銀幣押金，借得 [形狀奇怪的刀]。前往暗巷！',
        completedActIds: ['act_10101_06'],
        nextActId: 'act_10101_07',
        nextNodeIndex: 0,
        logCategory: 'story'
      };
    }
    const msg = '[任務] 借出 奇怪形狀的刀 需要支付 銀幣 2,000。';
    return { applied: false, message: msg, error: msg, logCategory: 'story' };
  }

  if (actionValue === 'barbary_branch_give_knife') {
    removeItemQty(character, 'WP02901', 1);
    character.flags.barbary_branch_give_knife = true;
    character.flags.pigeon_hideout_unlocked = true;
    character.flags.pigeon_hideout_closed = false;
    return {
      applied: true,
      message: '短刀被昆比奪走。解鎖 [皮皮幫據點] 與昆比盜賊全套訓練！',
      completedActIds: ['act_10101_07'],
      nextActId: 'act_10101_08a',
      nextNodeIndex: 0,
      logCategory: 'action'
    };
  }

  if (actionValue === 'barbary_branch_fight_quinby') {
    return {
      applied: true,
      message: '擊退了昆比的偷襲！逼問出皮皮幫秘密巢穴位置。',
      nextNodeIndex: 1,
      logCategory: 'story'
    };
  }

  if (actionValue === 'barbary_branch_go_hideout') {
    removeItemQty(character, 'WP02901', 1);
    character.flags.barbary_branch_hideout = true;
    character.flags.pigeon_hideout_unlocked = true;
    character.flags.pigeon_hideout_closed = false;
    return {
      applied: true,
      message: '前往皮皮幫據點見克門答，短刀被收繳。解鎖 [皮皮幫據點] 與昆比盜賊訓練！',
      completedActIds: ['act_10101_07'],
      nextActId: 'act_10101_08a',
      nextNodeIndex: 0,
      logCategory: 'action'
    };
  }

  if (actionValue === 'barbary_branch_return_mansion') {
    character.flags.barbary_branch_noble = true;
    character.flags.germien_training_unlocked = true;
    character.flags.pigeon_hideout_closed = true;
    character.silver = (character.silver || 0) + 5000;
    learnSkill(character, 'SK20108');
    return {
      applied: true,
      message: '短刀借沙奈鑑賞後歸還。獲得 5,000 銀幣賞金與技能 [忠誠]，解鎖傑米恩騎士訓練！皮皮幫據點暫時關閉。',
      completedActIds: ['act_10101_07'],
      nextActId: 'act_10101_08b',
      nextNodeIndex: 0,
      logCategory: 'action'
    };
  }

  if (actionValue === 'foca_refund_knife_deposit') {
    if (hasItem(character, 'WP02901') && character.flags.foca_knife_deposit_paid) {
      removeItemQty(character, 'WP02901', 1);
      character.silver = (character.silver || 0) + 2000;
      character.flags.foca_knife_deposit_paid = false;
      character.flags.foca_knife_deposit_refunded = true;
      return {
        applied: true,
        message: '將 [形狀奇怪的刀] 歸還佛卡，全額領回 2,000 銀幣押金！',
        logCategory: 'action'
      };
    }
    return { applied: false, message: '未持有 [形狀奇怪的刀] 或未支付押金。', error: 'REFUND_PRECONDITION_UNMET', logCategory: 'action' };
  }

  if (actionValue === 'mumu_quest_smell') {
    if ((character.reputation || 0) >= 5 && ctx.completedActs.includes('act_10000_05')) {
      return {
        applied: true,
        message: '在聖所察覺異樣的濃烈酒氣……',
        nextActId: 'act_10102_01',
        nextNodeIndex: 0,
        logCategory: 'story'
      };
    }
    return { applied: false, message: '聲望不足 5 或尚未完成序章。', error: 'QUEST_PRECONDITION_UNMET', logCategory: 'story' };
  }

  if (actionValue === 'mumu_beja_excuse' || actionValue === 'mumu_beja_blame_friend') {
    return {
      applied: true,
      message: '貝加要求準備解酒材料：蟻酸、黏液球、生命藥劑、湖畔草。',
      nextNodeIndex: 1,
      logCategory: 'story'
    };
  }

  if (actionValue === 'deliver_sobering_materials') {
    const needed = ['MT41005', 'MT41004', 'CS11001', 'MT21005'];
    if (needed.every((id) => hasItem(character, id))) {
      needed.forEach((id) => removeItemQty(character, id, 1));
      grantItem(character, 'CS11007', 1);
      return {
        applied: true,
        message: '[特製解酒劑] 製作成功！',
        completedActIds: ['act_10102_02'],
        logCategory: 'story'
      };
    }
    const msg = formatShortage([
      { name: '蟻酸', required: 1, current: hasItem(character, 'MT41005') ? 1 : 0 },
      { name: '黏液球', required: 1, current: hasItem(character, 'MT41004') ? 1 : 0 },
      { name: '生命藥劑', required: 1, current: hasItem(character, 'CS11001') ? 1 : 0 },
      { name: '湖畔草', required: 1, current: hasItem(character, 'MT21005') ? 1 : 0 }
    ]);
    return { applied: false, message: msg, error: msg, logCategory: 'action' };
  }

  if (actionValue === 'couple_quest_start') {
    return { applied: true, message: '承接委託。', completedActIds: ['act_10103_01'], logCategory: 'story' };
  }

  if (actionValue === 'deliver_couple_materials') {
    const leather = getItemQty(character, 'MT31005');
    const metal = getItemQty(character, 'MT11004');
    const acid = getItemQty(character, 'MT41005');
    if (leather >= 10 && metal >= 10 && acid >= 6) {
      removeItemQty(character, 'MT31005', 10);
      removeItemQty(character, 'MT11004', 10);
      removeItemQty(character, 'MT41005', 6);
      return {
        applied: true,
        message: '前往鍛造鋪找佛卡借用火爐。',
        completedActIds: ['act_10103_02'],
        logCategory: 'story'
      };
    }
    const baseMsg = formatShortage([
      { name: '硬皮', required: 10, current: leather },
      { name: '金屬廢料', required: 10, current: metal },
      { name: '蟻酸', required: 6, current: acid }
    ]);
    const msg = `${baseMsg}（建議來源：硬皮可接 CM40204／CM40202 或解體野豬、金屬廢料可接 CM40203／CM40206／CM40208 或解體地精、蟻酸可接 CM40205／CM40409）`;
    return { applied: false, message: msg, error: msg, logCategory: 'action' };
  }

  if (actionValue === 'deliver_bandolier_to_zomi') {
    return { applied: true, message: '送回肩帶。', completedActIds: ['act_10103_03'], logCategory: 'story' };
  }

  if (actionValue === 'foca_craft_bandolier') {
    const hasBp = hasItem(character, 'MT81001');
    const leather = getItemQty(character, 'MT31005');
    const metal = getItemQty(character, 'MT11004');
    const acid = getItemQty(character, 'MT41005');
    if (hasBp && leather >= 10 && metal >= 10 && acid >= 5) {
      removeItemQty(character, 'MT81001', 1);
      removeItemQty(character, 'MT31005', 10);
      removeItemQty(character, 'MT11004', 10);
      removeItemQty(character, 'MT41005', 5);
      grantItem(character, 'AR12101', 1);
      return { applied: true, message: '[野戰肩帶] 製作成功！', logCategory: 'action' };
    }
    const msg = formatShortage([
      { name: '野戰肩帶設計圖紙', required: 1, current: hasBp ? 1 : 0 },
      { name: '硬皮', required: 10, current: leather },
      { name: '金屬廢料', required: 10, current: metal },
      { name: '蟻酸', required: 5, current: acid }
    ]);
    return { applied: false, message: msg, error: msg, logCategory: 'action' };
  }

  if (actionValue === 'foca_quest_start') {
    return { applied: true, message: '佛卡嘗試突破七十層折疊鍛造。', nextActId: 'act_10104_01', nextNodeIndex: 0, logCategory: 'action' };
  }

  if (actionValue === 'deliver_foca_ore_materials') {
    const ore = getItemQty(character, 'MT11001');
    const metal = getItemQty(character, 'MT11004');
    if (ore >= 12 && metal >= 12) {
      removeItemQty(character, 'MT11001', 12);
      removeItemQty(character, 'MT11004', 12);
      return { applied: true, message: '佛卡開始折疊鍛打。', completedActIds: ['act_10104_01'], logCategory: 'story' };
    }
    const baseMsg = formatShortage([
      { name: '黑鐵礦石', required: 12, current: ore },
      { name: '金屬廢料', required: 12, current: metal }
    ]);
    const msg = `${baseMsg}（建議來源：黑鐵礦石可接 CM40208、金屬廢料可接 CM40203／CM40206／CM40208 或解體地精／竊鼠）`;
    return { applied: false, message: msg, error: msg, logCategory: 'action' };
  }

  if (actionValue === 'deliver_foca_food_materials') {
    const meat = getItemQty(character, 'MT31006');
    const tuber = getItemQty(character, 'MT21011');
    if (meat >= 12 && tuber >= 12) {
      removeItemQty(character, 'MT31006', 12);
      removeItemQty(character, 'MT21011', 12);
      return { applied: true, message: '前往道具店找泰納。', completedActIds: ['act_10104_02'], logCategory: 'story' };
    }
    const baseMsg = formatShortage([
      { name: '野獸精肉', required: 12, current: meat },
      { name: '高能塊莖', required: 12, current: tuber }
    ]);
    const msg = `${baseMsg}（建議來源：野獸精肉可接 CM40204 或解體野豬／森林狼、高能塊莖可接 CM40201）`;
    return { applied: false, message: msg, error: msg, logCategory: 'action' };
  }

  if (actionValue === 'foca_ask_barney_powder') {
    grantItem(character, 'MT91001', 1);
    return { applied: true, message: '前往醫護所請貝加查驗劑量。', nextNodeIndex: 1, logCategory: 'story' };
  }

  if (actionValue === 'foca_beja_check_powder') {
    removeItemQty(character, 'MT91001', 1);
    grantItem(character, 'MT91003', 1);
    return { applied: true, message: '貝加確認劑量無虞。', nextNodeIndex: 2, logCategory: 'story' };
  }

  if (actionValue === 'foca_cook_muscle_feast') {
    removeItemQty(character, 'MT91003', 1);
    grantItem(character, 'CS22001', 1);
    return { applied: true, message: '[巨大漢堡排] 製作成功！', completedActIds: ['act_10104_03'], logCategory: 'story' };
  }

  if (actionValue === 'foca_feed_feast') {
    removeItemQty(character, 'CS22001', 1);
    return { applied: true, message: '佛卡恢復體力。', completedActIds: ['act_10104_04'], logCategory: 'story' };
  }

  if (actionValue === 'kaidra_quest_start') {
    return { applied: true, message: '開始凱德拉委託。', completedActIds: ['act_10105_01'], logCategory: 'story' };
  }

  if (actionValue === 'kaidra_report_desert') {
    return { applied: true, message: '向凱德拉覆命。', completedActIds: ['act_10105_02'], logCategory: 'story' };
  }

  if (actionValue === 'kaidra_choice_pee' || actionValue === 'kaidra_choice_belly') {
    return { applied: true, message: '多多羅認可你的回報。', completedActIds: ['act_10105_03'], logCategory: 'story' };
  }

  if (actionValue === 'kaidra_choice_blame_kaidra') {
    return { applied: true, message: '多多羅要求你保守秘密。', completedActIds: ['act_10105_03'], logCategory: 'story' };
  }

  if (actionValue === 'kaidra_choice_opened_note') {
    let message = '已選擇古祭壇情報選項。';
    if (character.flags?.opened_herbalist_note) {
      character.reputation = (character.reputation || 0) + 10;
      message = '多多羅收下古祭壇情報，聲望 +10。';
    }
    return { applied: true, message, completedActIds: ['act_10105_03'], logCategory: 'story' };
  }

  if (actionValue === 'stir_answer_call') {
    character.stirSecretKey = true;
    character.flags.stir_awakened_key = true;
    character.flags.stir_secret_unlocked = true;
    return {
      applied: true,
      message: '已回應地下線人的聯絡，並取得通往斯提爾暗渠板塊的暗號權限（stir_underground）。',
      nextActId: 'act_10030_03a',
      nextNodeIndex: 0,
      sendMailId: 'mail_stir_awakening',
      logCategory: 'story'
    };
  }

  if (actionValue === 'stir_report_totoro') {
    return {
      applied: true,
      message: '將信件交給多多羅。',
      nextActId: 'act_10030_03b',
      nextNodeIndex: 0,
      sendMailId: 'mail_stir_awakening',
      logCategory: 'story'
    };
  }

  // Chapter 2 (幕 2-1 至 2-5) 關鍵選擇紀錄（殊途同歸，僅劇情差異與 storyImpact 留痕）
  const CH2_CHOICES: Record<
    string,
    { flagKey: string; flagVal: string; actId: string; nextActId?: string; message: string; isFinale?: boolean }
  > = {
    ch2_m1_keep_sample: {
      flagKey: 'ch2_m1_cargo',
      flagVal: 'keep_sample',
      actId: 'act_20000_01',
      nextActId: 'act_20000_02',
      message: '已私下留存一份支援藥水樣本，後續驗藥將多一段對照線索。'
    },
    ch2_m1_turn_in: {
      flagKey: 'ch2_m1_cargo',
      flagVal: 'turn_in',
      actId: 'act_20000_01',
      nextActId: 'act_20000_02',
      message: '已將異常藥水貨物上繳登記，帳冊追查線新增一筆正式紀錄。'
    },
    ch2_m2_tell_kemenda: {
      flagKey: 'ch2_m2_disclosure',
      flagVal: 'kemenda',
      actId: 'act_20000_02',
      nextActId: 'act_20000_03',
      message: '已私下將驗藥結果回報克門答，並記下對方的低聲警告。'
    },
    ch2_m2_tell_totoro: {
      flagKey: 'ch2_m2_disclosure',
      flagVal: 'totoro',
      actId: 'act_20000_02',
      nextActId: 'act_20000_03',
      message: '已將驗藥結果呈報多多羅，並收到公會內部的密查警告。'
    },
    ch2_m2_post_public: {
      flagKey: 'ch2_m2_disclosure',
      flagVal: 'public_forum',
      actId: 'act_20000_02',
      nextActId: 'act_20000_03',
      message: '已公開分享可公開之驗藥線索，城內開始流傳異動前兆的流言。'
    },
    ch2_m3_obey: {
      flagKey: 'ch2_m3_prince_order',
      flagVal: 'obey',
      actId: 'act_20000_03',
      nextActId: 'act_20000_04',
      message: '表面照辦二王子命令並暗中記下所有異狀細節。'
    },
    ch2_m3_delay: {
      flagKey: 'ch2_m3_prince_order',
      flagVal: 'delay',
      actId: 'act_20000_03',
      nextActId: 'act_20000_04',
      message: '已刻意拖延命令執行，觀察到王都暗線的急躁反應。'
    },
    ch2_m3_report_kemenda: {
      flagKey: 'ch2_m3_prince_order',
      flagVal: 'report',
      actId: 'act_20000_03',
      nextActId: 'act_20000_04',
      message: '已將二王子命令的違和感回報聯絡人，準備展開反調查。'
    },
    ch2_m4_reveal_potion_intel: {
      flagKey: 'ch2_m4_trial_intel',
      flagVal: 'reveal',
      actId: 'act_20000_04',
      nextActId: 'act_20000_05',
      message: '於試煉中亮出驗藥情報換取大公主信任，提前獲知二王子異狀情報。'
    },
    ch2_m4_hold_intel: {
      flagKey: 'ch2_m4_trial_intel',
      flagVal: 'hold',
      actId: 'act_20000_04',
      nextActId: 'act_20000_05',
      message: '暫未亮出驗藥情報，改由女僕長女兒線拼齊二王子異狀證據。'
    },
    ch2_m5_give_kemenda: {
      flagKey: 'ch2_m5_evidence_holder',
      flagVal: 'kemenda',
      actId: 'act_20000_05',
      message: '已將第二章完整證據交由克門答保管；第二章收束，獲得 銀幣 3,000、經驗 1,200 EXP、聲望 20。',
      isFinale: true
    },
    ch2_m5_give_princess: {
      flagKey: 'ch2_m5_evidence_holder',
      flagVal: 'princess',
      actId: 'act_20000_05',
      message: '已將第二章完整證據交由大公主保管；第二章收束，獲得 銀幣 3,000、經驗 1,200 EXP、聲望 20。',
      isFinale: true
    },
    ch2_m5_keep_self: {
      flagKey: 'ch2_m5_evidence_holder',
      flagVal: 'self',
      actId: 'act_20000_05',
      message: '已自行留存第二章完整證據副本；第二章收束，獲得 銀幣 3,000、經驗 1,200 EXP、聲望 20。',
      isFinale: true
    }
  };
  const ch2 = CH2_CHOICES[actionValue];
  if (ch2) {
    character.flags[ch2.flagKey] = ch2.flagVal;
    if (ch2.isFinale && !character.flags.ch2_finale_rewarded) {
      character.flags.ch2_finale_rewarded = true;
      character.silver = (character.silver || 0) + 3000;
      character.exp = (character.exp || 0) + 1200;
      character.reputation = (character.reputation || 0) + 20;
    }
    return {
      applied: true,
      message: ch2.message,
      completedActIds: [ch2.actId],
      ...(ch2.nextActId ? { nextActId: ch2.nextActId, nextNodeIndex: 0 } : {}),
      logCategory: 'story'
    };
  }

  // Stage 3 Part 1 (幕 3-1 至 3-4) 關鍵選擇紀錄（殊途同歸，僅劇情差異與 storyImpact 留痕）
  const CH3_P1_CHOICES: Record<
    string,
    { flagKey: string; flagVal: string; actId: string; nextActId?: string; message: string; isFinale?: boolean }
  > = {
    ch3_m1_expose_tam: {
      flagKey: 'ch3_m1_tam_fate',
      flagVal: 'exposed',
      actId: 'act_30000_01',
      nextActId: 'act_30000_02',
      message: '已公開揭發塔姆與假斯提爾水稅帳目，綠洲商路物價短期出現波動。'
    },
    ch3_m1_keep_tam_witness: {
      flagKey: 'ch3_m1_tam_fate',
      flagVal: 'kept_witness',
      actId: 'act_30000_01',
      nextActId: 'act_30000_02',
      message: '已留存塔姆作為活證據，後續談判桌上多握一張籌碼。'
    },
    ch3_m2_show_ledger: {
      flagKey: 'ch3_m2_opening_card',
      flagVal: 'ledger',
      actId: 'act_30000_02',
      nextActId: 'act_30000_03',
      message: '談判伊始先亮出水稅帳本，雙方達成先追查上游改道源頭之共識。'
    },
    ch3_m2_show_map: {
      flagKey: 'ch3_m2_opening_card',
      flagVal: 'waterway_map',
      actId: 'act_30000_02',
      nextActId: 'act_30000_03',
      message: '談判伊始先亮出妮可的水道測繪圖，雙方達成先追查上游改道源頭之共識。'
    },
    ch3_m2_show_potion: {
      flagKey: 'ch3_m2_opening_card',
      flagVal: 'potion_intel',
      actId: 'act_30000_02',
      nextActId: 'act_30000_03',
      message: '談判伊始先亮出驗藥情報，雙方達成先追查上游改道源頭之共識。'
    },
    ch3_m3_hide_for_kurt: {
      flagKey: 'ch3_m3_kurt_council',
      flagVal: 'concealed',
      actId: 'act_30000_03',
      nextActId: 'act_30000_04',
      message: '暫替庫爾特向長老議會隱瞞私自求援細節，瑟琳的接見態度轉趨謹慎。'
    },
    ch3_m3_report_with_kurt: {
      flagKey: 'ch3_m3_kurt_council',
      flagVal: 'reported',
      actId: 'act_30000_03',
      nextActId: 'act_30000_04',
      message: '陪庫爾特向長老議會正面報告外圍危局，瑟琳當面重申祈魯雅不選邊但願作證。'
    },
    ch3_m4_support_rex: {
      flagKey: 'ch3_m4_beastkin_stance',
      flagVal: 'rex',
      actId: 'act_30000_04',
      message: '表態支持雷克斯強硬回應誣陷；降靈術傳承如常開放，獲得 銀幣 4,000、經驗 1,800 EXP、聲望 25。',
      isFinale: true
    },
    ch3_m4_support_una: {
      flagKey: 'ch3_m4_beastkin_stance',
      flagVal: 'una',
      actId: 'act_30000_04',
      message: '表態支持烏娜薩滿以克制與降靈術優先；降靈術傳承如常開放，獲得 銀幣 4,000、經驗 1,800 EXP、聲望 25。',
      isFinale: true
    }
  };
  const ch3p1 = CH3_P1_CHOICES[actionValue];
  if (ch3p1) {
    character.flags[ch3p1.flagKey] = ch3p1.flagVal;
    if (ch3p1.isFinale && !character.flags.ch3_p1_finale_rewarded) {
      character.flags.ch3_p1_finale_rewarded = true;
      character.silver = (character.silver || 0) + 4000;
      character.exp = (character.exp || 0) + 1800;
      character.reputation = (character.reputation || 0) + 25;
    }
    return {
      applied: true,
      message: ch3p1.message,
      completedActIds: [ch3p1.actId],
      ...(ch3p1.nextActId ? { nextActId: ch3p1.nextActId, nextNodeIndex: 0 } : {}),
      logCategory: 'story'
    };
  }

  // Stage 3 Part 2 (幕 3-5 至 3-8) 關鍵選擇紀錄（嚴守裁定 4A / 6C / 13，僅劇情差異與 storyImpact 留痕）
  const CH3_P2_CHOICES: Record<
    string,
    { flagKey: string; flagVal: string; actId: string; nextActId?: string; message: string; isFinale?: boolean }
  > = {
    ch3_m5_save_people: {
      flagKey: 'ch3_m5_palace_priority',
      flagVal: 'save_people',
      actId: 'act_30000_05',
      nextActId: 'act_30000_06',
      message: '崩塌瞬間優先救出巴頓‧石指與妮可，後續圖紙鑑定與鍛造諮詢更為順暢（圖紙與材料仍分開取得）。'
    },
    ch3_m5_grab_blueprints: {
      flagKey: 'ch3_m5_palace_priority',
      flagVal: 'grab_blueprints',
      actId: 'act_30000_05',
      nextActId: 'act_30000_06',
      message: '崩塌瞬間搶下古代工坊圖紙殘卷，巴頓與妮可亦自行脫險（圖紙與材料仍分開取得）。'
    },
    ch3_m6_show_guildmaster: {
      flagKey: 'ch3_m6_swamp_negotiation',
      flagVal: 'guildmaster_endorsement',
      actId: 'act_30000_06',
      nextActId: 'act_30000_07',
      message: '直接亮出公會長多多羅的背書，沼人大姊頭‧薩洛瑪言詞冷峻但仍依約簽發暗河通行許可。'
    },
    ch3_m6_help_first: {
      flagKey: 'ch3_m6_swamp_negotiation',
      flagVal: 'personal_help_first',
      actId: 'act_30000_06',
      nextActId: 'act_30000_07',
      message: '先以個人身分協助沼人聚落處置水位異常與魔物，薩洛瑪態度緩和並簽發暗河通行許可。'
    },
    ch3_m7_give_sanai: {
      flagKey: 'ch3_m7_witch_letter_holder',
      flagVal: 'sanai',
      actId: 'act_30000_07',
      nextActId: 'act_30000_08',
      message: '將女巫遺骸留書交給沙奈，她沉默收起恩師筆跡並記下契約之法線索。'
    },
    ch3_m7_give_una: {
      flagKey: 'ch3_m7_witch_letter_holder',
      flagVal: 'una',
      actId: 'act_30000_07',
      nextActId: 'act_30000_08',
      message: '將女巫遺骸留書交由烏娜薩滿對照古譜，契約之法與降靈術的關聯愈發清晰。'
    },
    ch3_m7_keep_self: {
      flagKey: 'ch3_m7_witch_letter_holder',
      flagVal: 'self',
      actId: 'act_30000_07',
      nextActId: 'act_30000_08',
      message: '由自己妥善保管女巫遺骸留書，後續北境學堂查閱典籍時可作比對。'
    },
    ch3_m8_public_trial: {
      flagKey: 'ch3_m8_fake_bloodline_fate',
      flagVal: 'public_trial',
      actId: 'act_30000_08',
      message: '將假血脈送交公開審判（真實身分懸置未明）；後殿決戰收束，獲得 銀幣 5,000、經驗 2,400 EXP、聲望 30。',
      isFinale: true
    },
    ch3_m8_release_quietly: {
      flagKey: 'ch3_m8_fake_bloodline_fate',
      flagVal: 'released',
      actId: 'act_30000_08',
      message: '私下放走假血脈（真實身分懸置未明）；後殿決戰收束，獲得 銀幣 5,000、經驗 2,400 EXP、聲望 30。',
      isFinale: true
    },
    ch3_m8_hand_to_stir: {
      flagKey: 'ch3_m8_fake_bloodline_fate',
      flagVal: 'handed_to_stir',
      actId: 'act_30000_08',
      message: '將假血脈交由斯提爾殘黨處置（真實身分懸置未明）；後殿決戰收束，獲得 銀幣 5,000、經驗 2,400 EXP、聲望 30。',
      isFinale: true
    }
  };
  const ch3p2 = CH3_P2_CHOICES[actionValue];
  if (ch3p2) {
    character.flags[ch3p2.flagKey] = ch3p2.flagVal;
    if (ch3p2.isFinale && !character.flags.ch3_p2_finale_rewarded) {
      character.flags.ch3_p2_finale_rewarded = true;
      character.silver = (character.silver || 0) + 5000;
      character.exp = (character.exp || 0) + 2400;
      character.reputation = (character.reputation || 0) + 30;
    }
    return {
      applied: true,
      message: ch3p2.message,
      completedActIds: [ch3p2.actId],
      ...(ch3p2.nextActId ? { nextActId: ch3p2.nextActId, nextNodeIndex: 0 } : {}),
      logCategory: 'story'
    };
  }

  // Stage 3 Part 3: Northland Town (幕 4-1 至 4-3) 關鍵選擇紀錄
  const CH4_NORTH_CHOICES: Record<
    string,
    { flagKey: string; flagVal: string; actId: string; nextActId?: string; message: string; isFinale?: boolean }
  > = {
    ch4_m1_pay_toll: {
      flagKey: 'ch4_m1_entry_method',
      flagVal: 'paid_toll',
      actId: 'act_40000_01',
      nextActId: 'act_40000_02',
      message: '依北境規矩繳納過路費並完成盤問，赫爾加准許進入高階魔法學堂。'
    },
    ch4_m1_take_trial: {
      flagKey: 'ch4_m1_entry_method',
      flagVal: 'passed_trial',
      actId: 'act_40000_01',
      nextActId: 'act_40000_02',
      message: '正面通過赫爾加的守門考驗贏得敬重，高階魔法學堂對你敞開大門。'
    },
    ch4_m1_show_token: {
      flagKey: 'ch4_m1_entry_method',
      flagVal: 'showed_token',
      actId: 'act_40000_01',
      nextActId: 'act_40000_02',
      message: '亮出陣營信物後赫爾加冷笑一聲仍按北境規矩驗過實力，學堂照常開放。'
    },
    ch4_m2_investigate_client: {
      flagKey: 'ch4_m2_anonymous_client',
      flagVal: 'investigated',
      actId: 'act_40000_02',
      nextActId: 'act_40000_03',
      message: '暗中追查匿名委託人，提前聽聞雪原深處女巫一族的零星傳聞。'
    },
    ch4_m2_focus_cleanup: {
      flagKey: 'ch4_m2_anonymous_client',
      flagVal: 'focused_cleanup',
      actId: 'act_40000_02',
      nextActId: 'act_40000_03',
      message: '專心完成裂縫汙染源清理，保留與匿名委託人的後續接觸空間。'
    },
    ch4_m3_hand_to_helga: {
      flagKey: 'ch4_m3_captive_custody',
      flagVal: 'helga',
      actId: 'act_40000_03',
      message: '將俘虜交由赫爾加中立看管，供詞指向兩邊之外的第三方；北境篇收束，獲得 銀幣 5,500、經驗 2,800 EXP、聲望 35。',
      isFinale: true
    },
    ch4_m3_hand_to_faction: {
      flagKey: 'ch4_m3_captive_custody',
      flagVal: 'faction',
      actId: 'act_40000_03',
      message: '將俘虜押交己方聯絡人審訊，比對後確認襲擊者不屬雙方；北境篇收束，獲得 銀幣 5,500、經驗 2,800 EXP、聲望 35。',
      isFinale: true
    },
    ch4_m3_interrogate_private: {
      flagKey: 'ch4_m3_captive_custody',
      flagVal: 'private',
      actId: 'act_40000_03',
      message: '私下審問俘虜取得關鍵供詞，證實第三方嫁禍兩邊；北境篇收束，獲得 銀幣 5,500、經驗 2,800 EXP、聲望 35。',
      isFinale: true
    }
  };
  const ch4n = CH4_NORTH_CHOICES[actionValue];
  if (ch4n) {
    character.flags[ch4n.flagKey] = ch4n.flagVal;
    if (ch4n.isFinale && !character.flags.ch4_north_finale_rewarded) {
      character.flags.ch4_north_finale_rewarded = true;
      character.silver = (character.silver || 0) + 5500;
      character.exp = (character.exp || 0) + 2800;
      character.reputation = (character.reputation || 0) + 35;
    }
    return {
      applied: true,
      message: ch4n.message,
      completedActIds: [ch4n.actId],
      ...(ch4n.nextActId ? { nextActId: ch4n.nextActId, nextNodeIndex: 0 } : {}),
      logCategory: 'story'
    };
  }

  // Chapter 3 -> Climax -> Finale & Rebirth (幕 5-1 至 7-3) 關鍵選擇紀錄
  const ENDGAME_CHOICES: Record<
    string,
    {
      flagKey: string;
      flagVal: string;
      actId: string;
      nextActId?: string;
      message: string;
      rewardTag?: string;
      rewardSilver?: number;
      rewardExp?: number;
      rewardRep?: number;
    }
  > = {
    ch5_m1_publish_now: {
      flagKey: 'ch5_m1_shield_evidence',
      flagVal: 'published_now',
      actId: 'act_50000_01',
      nextActId: 'act_50000_02',
      message: '立即公開斷盾與爪痕證據，城內與論壇輿論率先轉向追查王宮周邊。'
    },
    ch5_m1_wait_complete: {
      flagKey: 'ch5_m1_shield_evidence',
      flagVal: 'waited',
      actId: 'act_50000_01',
      nextActId: 'act_50000_02',
      message: '暫先保留斷盾證據待拼齊全貌，後續合作說服將更為順暢。'
    },
    ch5_m2_rescue_maid_first: {
      flagKey: 'ch5_m2_rescue_order',
      flagVal: 'maid_first',
      actId: 'act_50000_02',
      nextActId: 'act_50000_03',
      message: '優先馳援女僕長女兒並接續護住驗藥紀錄保管者，兩名關鍵證人皆成功獲救。'
    },
    ch5_m2_rescue_record_first: {
      flagKey: 'ch5_m2_rescue_order',
      flagVal: 'record_first',
      actId: 'act_50000_02',
      nextActId: 'act_50000_03',
      message: '優先馳援驗藥紀錄保管者並接續救出女僕長女兒，兩名關鍵證人皆成功獲救。'
    },
    ch5_m3_angle_captain: {
      flagKey: 'ch5_m3_persuasion_angle',
      flagVal: 'captain_death',
      actId: 'act_50000_03',
      nextActId: 'act_60000_01',
      message: '以隊長之死與封印記憶的真相說服關鍵第三方；第三章收束，獲得 銀幣 6,000、經驗 3,200 EXP、聲望 40。',
      rewardTag: 'ch5_finale_rewarded',
      rewardSilver: 6000,
      rewardExp: 3200,
      rewardRep: 40
    },
    ch5_m3_angle_unsung: {
      flagKey: 'ch5_m3_persuasion_angle',
      flagVal: 'unsung_sacrifice',
      actId: 'act_50000_03',
      nextActId: 'act_60000_01',
      message: '以舊攻略組開道斷後的無名犧牲說服關鍵第三方；第三章收束，獲得 銀幣 6,000、經驗 3,200 EXP、聲望 40。',
      rewardTag: 'ch5_finale_rewarded',
      rewardSilver: 6000,
      rewardExp: 3200,
      rewardRep: 40
    },
    ch5_m3_angle_potion: {
      flagKey: 'ch5_m3_persuasion_angle',
      flagVal: 'potion_evidence',
      actId: 'act_50000_03',
      nextActId: 'act_60000_01',
      message: '以支援藥水與認知干擾的鐵證說服關鍵第三方；第三章收束，獲得 銀幣 6,000、經驗 3,200 EXP、聲望 40。',
      rewardTag: 'ch5_finale_rewarded',
      rewardSilver: 6000,
      rewardExp: 3200,
      rewardRep: 40
    },
    ch6_m1_princess_public: {
      flagKey: 'ch6_m1_princess_intel',
      flagVal: 'public',
      actId: 'act_60000_01',
      nextActId: 'act_60000_02',
      message: '大公主當眾公開全部情報，雙線證據正式合流並確立新秩序正當性。'
    },
    ch6_m1_princess_leverage: {
      flagKey: 'ch6_m1_princess_intel',
      flagVal: 'leverage',
      actId: 'act_60000_01',
      nextActId: 'act_60000_02',
      message: '大公主保留部分籌碼作為後續對峙後手，雙線合作照常成立。'
    },
    ch6_m2_reveal_public: {
      flagKey: 'ch6_m2_bluetongue_reveal',
      flagVal: 'public',
      actId: 'act_60000_02',
      nextActId: 'act_60000_03',
      message: '當眾公開真大王子藍舌身分證據，穆姆作證揭開背叛與奔襲真相（大公主身世留待其自決）。'
    },
    ch6_m2_confront_private: {
      flagKey: 'ch6_m2_bluetongue_reveal',
      flagVal: 'private',
      actId: 'act_60000_02',
      nextActId: 'act_60000_03',
      message: '先安排藍舌與大公主私下對質後再對外宣布，穆姆作證揭開背叛與奔襲真相。'
    },
    ch6_m3_clause_no_potion: {
      flagKey: 'ch6_m3_first_clause',
      flagVal: 'no_potion',
      actId: 'act_60000_03',
      nextActId: 'act_70000_01',
      message: '以「永不再下藥」為第一條立下新契約秩序；合作高潮收束，全城鎮 S 級委託池開放，獲得 銀幣 8,000、經驗 4,000 EXP、聲望 50。',
      rewardTag: 'ch6_finale_rewarded',
      rewardSilver: 8000,
      rewardExp: 4000,
      rewardRep: 50
    },
    ch6_m3_clause_open_arts: {
      flagKey: 'ch6_m3_first_clause',
      flagVal: 'open_arts',
      actId: 'act_60000_03',
      nextActId: 'act_70000_01',
      message: '以「公開傳承降靈術與契約之法」為第一條立下新契約秩序；合作高潮收束，全城鎮 S 級委託池開放，獲得 銀幣 8,000、經驗 4,000 EXP、聲望 50。',
      rewardTag: 'ch6_finale_rewarded',
      rewardSilver: 8000,
      rewardExp: 4000,
      rewardRep: 50
    },
    ch6_m3_clause_autonomy: {
      flagKey: 'ch6_m3_first_clause',
      flagVal: 'autonomy',
      actId: 'act_60000_03',
      nextActId: 'act_70000_01',
      message: '以「承認各族自治權」為第一條立下新契約秩序；合作高潮收束，全城鎮 S 級委託池開放，獲得 銀幣 8,000、經驗 4,000 EXP、聲望 50。',
      rewardTag: 'ch6_finale_rewarded',
      rewardSilver: 8000,
      rewardExp: 4000,
      rewardRep: 50
    },
    ch7_m1_bring_sanai: {
      flagKey: 'ch7_m1_witch_visit',
      flagVal: 'with_sanai',
      actId: 'act_70000_01',
      nextActId: 'act_70000_02',
      message: '帶沙奈一同面見女巫一族，回收恩師遺骸線索並獲知裂縫現況。'
    },
    ch7_m1_go_alone: {
      flagKey: 'ch7_m1_witch_visit',
      flagVal: 'alone',
      actId: 'act_70000_01',
      nextActId: 'act_70000_02',
      message: '獨自先行入帳面見女巫一族，正式建立與裂縫守望者的對話。'
    },
    ch7_m2_question_betrayal: {
      flagKey: 'ch7_m2_leader_attitude',
      flagVal: 'questioned',
      actId: 'act_70000_02',
      nextActId: 'act_70000_03',
      message: '直言質問女巫首領當年的代價，她沉默承認此刻力量仍不足以徹底封印魔神。'
    },
    ch7_m2_understand_loss: {
      flagKey: 'ch7_m2_leader_attitude',
      flagVal: 'understood',
      actId: 'act_70000_02',
      nextActId: 'act_70000_03',
      message: '理解女巫首領止損的無奈與痛楚，確認須另尋更強力量對抗裂縫彼端的魔神。'
    },
    ch7_m2_propose_coop: {
      flagKey: 'ch7_m2_leader_attitude',
      flagVal: 'cooperation',
      actId: 'act_70000_02',
      nextActId: 'act_70000_03',
      message: '向女巫首領提出聯手對抗魔神，雙方約定以女神之力為下一階段積蓄根基。'
    },
    ch7_m3_stay_world: {
      flagKey: 'ch7_m3_ending_choice',
      flagVal: 'stay_world',
      actId: 'act_70000_03',
      message: '選擇留守本世繼續常駐 S 級委託與新秩序建設；女神轉生大門仍為你敞開。'
    }
  };
  const endChoice = ENDGAME_CHOICES[actionValue];
  if (endChoice) {
    character.flags[endChoice.flagKey] = endChoice.flagVal;
    if (endChoice.rewardTag && !character.flags[endChoice.rewardTag]) {
      character.flags[endChoice.rewardTag] = true;
      character.silver = (character.silver || 0) + (endChoice.rewardSilver ?? 0);
      character.exp = (character.exp || 0) + (endChoice.rewardExp ?? 0);
      character.reputation = (character.reputation || 0) + (endChoice.rewardRep ?? 0);
    }
    return {
      applied: true,
      message: endChoice.message,
      completedActIds: [endChoice.actId],
      ...(endChoice.nextActId ? { nextActId: endChoice.nextActId, nextNodeIndex: 0 } : {}),
      logCategory: 'story'
    };
  }

  if (actionValue === 'ch7_m3_trigger_rebirth') {
    const rb = applyRebirthToCharacter(character);
    return {
      applied: true,
      message: `已藉女神之力完成第 ${rb.newRebirthCount} 次轉生：保留 ${Math.round(rb.retentionRate * 100)}% 經驗（${rb.retainedExp} EXP），主支線進度與第一章選邊已重置，可體驗另一側視角。`,
      nextActId: 'act_10000_00',
      nextNodeIndex: 0,
      logCategory: 'story'
    };
  }

  if (actionValue === 'teyna_herb_repeat_handin') {
    const tearCount = getItemQty(character, 'MT21004');
    const legacyCount = getItemQty(character, 'MT21001');
    if (tearCount >= 5 || legacyCount >= 100) {
      if (tearCount >= 5) removeItemQty(character, 'MT21004', 5);
      else removeItemQty(character, 'MT21001', 100);
      const repeatCount = character.flags.teyna_herb_repeat_count || 0;
      const reward = evaluateTeynaHerbReward(repeatCount);
      character.silver = (character.silver || 0) + reward.silver;
      character.exp = (character.exp || 0) + reward.exp;
      character.reputation = (character.reputation || 0) + reward.rep;
      grantItem(character, reward.itemId, 1);
      character.flags.teyna_herb_repeat_count = repeatCount + 1;
      return {
        applied: true,
        message: `獲得 銀幣 ${reward.silver}、經驗 ${reward.exp} EXP、聲望 ${reward.rep}。`,
        completedActIds: ['act_10106_01'],
        logCategory: 'action'
      };
    }
    const msg = `[任務] 素材不足：[晨星淚](MT21004) 尚缺 ${5 - tearCount}（可承接委託 CM40207／CM40101／CM40102 取得）`;
    return { applied: false, message: msg, error: msg, logCategory: 'action' };
  }

  if (actionValue === 'to_act_10107_02') {
    return { applied: true, message: '前往鍛造鋪。', nextActId: 'act_10107_02', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'guard_supply_submit_materials') {
    return { applied: true, message: '佛卡開始加固衛兵軍械。', completedActIds: ['act_10107_02'], nextActId: 'act_10107_03', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'guard_supply_dispatch_escort') {
    return { applied: true, message: '軍械車隊抵達平原哨所並完成驗收。', completedActIds: ['act_10107_03'], nextActId: 'act_10107_04', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'guard_supply_finish') {
    const alreadyDone = Boolean(character.flags.guard_supply_completed);
    if (!alreadyDone) {
      character.silver = (character.silver || 0) + 1500;
      character.exp = (character.exp || 0) + 600;
      character.reputation = (character.reputation || 0) + 30;
      character.flags.foca_advanced_armor_unlocked = true;
      character.flags.guard_supply_completed = true;
    }
    return {
      applied: true,
      message: alreadyDone
        ? '已完成邊境巡防軍需。'
        : '完成支線【邊境巡防軍需】！獲得 1500 銀幣、600 經驗值、30 聲望，並解鎖進階防具目錄。',
      completedActIds: ['act_10107_04'],
      logCategory: 'action'
    };
  }

  if (actionValue === 'barbary_dispatch_heist') {
    return { applied: true, message: '出發執行委託。', nextActId: 'act_10101_09a', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'to_act_10101_10a') {
    return { applied: true, message: '進入審問環節。', nextActId: 'act_10101_10a', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'barbary_clue_green' || actionValue === 'barbary_clue_purple' || actionValue === 'barbary_clue_gray') {
    const color = actionValue === 'barbary_clue_green' ? 'green' : actionValue === 'barbary_clue_purple' ? 'purple' : 'gray';
    const evalRes = evaluateQuinbyCloakClue(color);
    character.flags.quinby_clue_correct = evalRes.isCorrect;
    return {
      applied: true,
      message: '線索已確認。',
      nextActId: ctx.currentActId === 'act_10101_10a' ? 'act_10101_11a' : 'act_10101_12b',
      nextNodeIndex: 0,
      logCategory: 'story'
    };
  }
  if (actionValue === 'barbary_dispatch_duel') {
    return { applied: true, message: '進入決鬥。', nextActId: 'act_10101_12a', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'barbary_duel_settle') {
    const duelRes = evaluateGermienDuelResult(true, 1000, 500);
    character.silver = (character.silver || 0) + duelRes.silverReward;
    character.exp = (character.exp || 0) + duelRes.expReward;
    character.flags.barbary_duel_victory = true;
    return { applied: true, message: '決鬥結算完成。', nextActId: duelRes.nextActId, nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'barbary_dispatch_mansion_escort') {
    return { applied: true, message: '出發護衛。', nextActId: 'act_10101_09b', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'to_act_10101_10b') {
    return { applied: true, message: '前往下一節。', nextActId: 'act_10101_10b', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'barbary_open_pigeon_hideout') {
    character.flags.pigeon_hideout_unlocked = true;
    character.flags.pigeon_hideout_closed = false;
    return { applied: true, message: '解鎖皮皮幫據點。', nextActId: 'act_10101_11b', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'to_act_10101_13b') {
    return { applied: true, message: '前往下一節。', nextActId: 'act_10101_13b', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'barbary_phase2_finish') {
    character.flags.barbary_necklace_phase2_completed = true;
    const targetAct = ctx.currentActId === 'act_10101_13a' ? 'act_10101_13a' : 'act_10101_13b';
    return {
      applied: true,
      message: '巴巴利家的項鍊第二階段完結！項鍊去向已獲知，等待北方區域開放。',
      completedActIds: [targetAct],
      logCategory: 'action'
    };
  }

  if (actionValue === 'to_act_10112_02') {
    return { applied: true, message: '前往下一節。', completedActIds: ['act_10112_01'], nextActId: 'act_10112_02', nextNodeIndex: 0, logCategory: 'story' };
  }
  if (actionValue === 'foca_hundredfold_complete') {
    removeItemQty(character, 'QT91002', 1);
    character.silver = (character.silver || 0) + 2000;
    character.exp = (character.exp || 0) + 1000;
    character.flags.foca_hundredfold_mastered = true;
    return {
      applied: true,
      message: '佛卡完成鍛藝突破！獲得 2,000 銀幣、1,000 EXP，解鎖高階名器鍛造！',
      completedActIds: ['act_10112_02'],
      logCategory: 'story'
    };
  }

  if (actionValue === 'scout_repeat_handin') {
    if (getItemQty(character, 'item_forest_wolf_fang') >= 5 && getItemQty(character, 'item_rough_leather') >= 3) {
      removeItemQty(character, 'item_forest_wolf_fang', 5);
      removeItemQty(character, 'item_rough_leather', 3);
      character.silver = (character.silver || 0) + 400;
      character.exp = (character.exp || 0) + 150;
      grantItem(character, 'MT51001', 1);
      return { applied: true, message: '完成斥候重複交付。', completedActIds: ['act_10108_01'], logCategory: 'action' };
    }
    return { applied: false, message: '素材不足。', error: 'INSUFFICIENT_MATERIALS', logCategory: 'action' };
  }

  if (actionValue === 'caregiver_repeat_handin') {
    if (getItemQty(character, 'MT21003') >= 5 && getItemQty(character, 'CS11004') >= 3) {
      removeItemQty(character, 'MT21003', 5);
      removeItemQty(character, 'CS11004', 3);
      character.silver = (character.silver || 0) + 350;
      character.exp = (character.exp || 0) + 120;
      grantItem(character, 'MT51001', 1);
      return { applied: true, message: '完成照護重複交付。', completedActIds: ['act_10109_01'], logCategory: 'action' };
    }
    return { applied: false, message: '素材不足。', error: 'INSUFFICIENT_MATERIALS', logCategory: 'action' };
  }

  if (actionValue === 'foreman_repeat_handin') {
    if (getItemQty(character, 'MT21001') >= 5 && getItemQty(character, 'MT11002') >= 5 && getItemQty(character, 'MT11001') >= 3) {
      removeItemQty(character, 'MT21001', 5);
      removeItemQty(character, 'MT11002', 5);
      removeItemQty(character, 'MT11001', 3);
      character.silver = (character.silver || 0) + 450;
      character.exp = (character.exp || 0) + 160;
      grantItem(character, 'MT51001', 1);
      return { applied: true, message: '完成工頭重複交付。', completedActIds: ['act_10110_01'], logCategory: 'action' };
    }
    return { applied: false, message: '素材不足。', error: 'INSUFFICIENT_MATERIALS', logCategory: 'action' };
  }

  if (actionValue === 'attendant_repeat_handin') {
    if (getItemQty(character, 'MT21004') >= 3 && getItemQty(character, 'MT41004') >= 3) {
      removeItemQty(character, 'MT21004', 3);
      removeItemQty(character, 'MT41004', 3);
      character.silver = (character.silver || 0) + 400;
      character.exp = (character.exp || 0) + 150;
      grantItem(character, 'MT51001', 1);
      return { applied: true, message: '完成侍從重複交付。', completedActIds: ['act_10111_01'], logCategory: 'action' };
    }
    return { applied: false, message: '素材不足。', error: 'INSUFFICIENT_MATERIALS', logCategory: 'action' };
  }

  if (actionValue === 'oasis_repeat_handin') {
    if (getItemQty(character, 'MT41001') >= 5 && getItemQty(character, 'item_scorpion_venom_gland') >= 3) {
      removeItemQty(character, 'MT41001', 5);
      removeItemQty(character, 'item_scorpion_venom_gland', 3);
      character.silver = (character.silver || 0) + 600;
      character.exp = (character.exp || 0) + 250;
      grantItem(character, 'CS11005', 2);
      return { applied: true, message: '完成綠洲重複交付。', completedActIds: ['act_10113_01'], logCategory: 'action' };
    }
    return { applied: false, message: '素材不足。', error: 'INSUFFICIENT_MATERIALS', logCategory: 'action' };
  }

  if (actionValue === 'forest_repeat_handin') {
    if (getItemQty(character, 'item_forest_wolf_fang') >= 5 && getItemQty(character, 'MT21002') >= 5) {
      removeItemQty(character, 'item_forest_wolf_fang', 5);
      removeItemQty(character, 'MT21002', 5);
      character.silver = (character.silver || 0) + 650;
      character.exp = (character.exp || 0) + 280;
      grantItem(character, 'MT52001', 1);
      return { applied: true, message: '完成森林重複交付。', completedActIds: ['act_10114_01'], logCategory: 'action' };
    }
    return { applied: false, message: '素材不足。', error: 'INSUFFICIENT_MATERIALS', logCategory: 'action' };
  }

  if (
    actionValue === 'ql20116_stance_restoration' ||
    actionValue === 'ql20116_stance_kingdom' ||
    actionValue === 'ql20117_stance_restoration' ||
    actionValue === 'ql20117_stance_kingdom' ||
    actionValue === 'ql20118_stance_restoration' ||
    actionValue === 'ql20118_stance_kingdom'
  ) {
    const prefix = actionValue.slice(0, 7);
    const stance = actionValue.endsWith('_restoration') ? 'RESTORATION' : 'KINGDOM';
    character.flags[`stance_${prefix}`] = stance;
    const nextActId = `act_10${prefix.slice(4, 7)}_04`;
    return {
      applied: true,
      message: `已記錄立場：[${stance}]。`,
      nextActId,
      nextNodeIndex: 0,
      logCategory: 'story'
    };
  }

  const reward = TRACK_MAP[actionValue];
  if (reward) {
    if (reward.type === 'skill') {
      learnSkill(character, reward.id);
    } else {
      grantItem(character, reward.id, 1);
    }
    character.silver = (character.silver || 0) + reward.silver;
    character.exp = (character.exp || 0) + reward.exp;
    character.reputation = (character.reputation || 0) + reward.rep;
    return {
      applied: true,
      message: `完成支線任務！獲得 銀幣 ${reward.silver}、經驗 ${reward.exp} EXP、聲望 ${reward.rep}。`,
      completedActIds: [ctx.currentActId],
      logCategory: 'action'
    };
  }

  if (actionValue.startsWith('SK') || actionValue.startsWith('sk_') || actionValue.startsWith('skill_')) {
    learnSkill(character, actionValue);
    return {
      applied: true,
      message: `習得戰術技能 [${actionValue}]。`,
      nextNodeIndex: (ctx.currentNodeIndex ?? 0) + 1,
      logCategory: 'menu'
    };
  }

  return { applied: false, message: `未知的劇情選項：${actionValue}`, error: 'UNKNOWN_STORY_CHOICE', logCategory: 'story' };
}
