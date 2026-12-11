import { describe, it, expect } from 'vitest';
import { MASTER_TALENTS, TALENTS_BY_ID, getTalentsByRace } from './masterTalents';
import { validateTalentSchema } from '../../domain/talent/types';
import { isTalentUnlocked } from '../../domain/talent/talentUnlockEvaluator';
import { executeSynthesis } from '../../domain/talent/talentSynthesisEngine';
import type { RaceType } from '../../domain/character/types';

describe('Data Tier: Unified Master Talents Database Validation', () => {
  it('validates all seeded talents conform to the schema with unique IDs', () => {
    const ids = new Set<string>();
    for (const t of MASTER_TALENTS) {
      expect(validateTalentSchema(t)).toBe(true);
      expect(t.id).toMatch(/^TL\d{5}$/);
      expect(ids.has(t.id)).toBe(false);
      ids.add(t.id);
    }
  });

  it('ensures all recipe ingredients (including race-specific overrides) reference valid talents in the database', () => {
    for (const t of MASTER_TALENTS) {
      if (t.synthesizedFrom) {
        expect(t.synthesizedFrom.length).toBeGreaterThanOrEqual(2);
        for (const ingredientId of t.synthesizedFrom) {
          expect(TALENTS_BY_ID.has(ingredientId)).toBe(true);
        }
      }
      if (t.raceConfigs) {
        for (const cfg of Object.values(t.raceConfigs)) {
          if (cfg?.synthesizedFrom) {
            expect(cfg.synthesizedFrom.length).toBeGreaterThanOrEqual(2);
            for (const ingredientId of cfg.synthesizedFrom) {
              expect(TALENTS_BY_ID.has(ingredientId)).toBe(true);
            }
          }
        }
      }
    }
  });

  it('guarantees no talent uses circular attribute thresholds in unlock counters', () => {
    const forbiddenAttributes = ['STR', 'AGI', 'VIT', 'INT', 'DEX', 'LUK', 'SPR'];
    for (const t of MASTER_TALENTS) {
      if (t.unlock.counters) {
        for (const counterKey of Object.keys(t.unlock.counters)) {
          expect(forbiddenAttributes.includes(counterKey)).toBe(false);
        }
      }
      if (t.raceConfigs) {
        for (const cfg of Object.values(t.raceConfigs)) {
          if (cfg?.unlock?.counters) {
            for (const counterKey of Object.keys(cfg.unlock.counters)) {
              expect(forbiddenAttributes.includes(counterKey)).toBe(false);
            }
          }
        }
      }
    }
  });

  it('verifies overlapping shared talents across races with distinct race-specific unlock conditions and recipes', () => {
    const humanTalents = getTalentsByRace('human');
    const hlTalents = getTalentsByRace('highlander');

    // Shared attribute talent: 力量 I (t_str_1)
    const humStr1 = humanTalents.find(t => t.legacyId === 't_str_1');
    const hlStr1 = hlTalents.find(t => t.legacyId === 't_str_1');
    expect(humStr1?.name).toBe('力量 I');
    expect(hlStr1?.name).toBe('力量 I');
    expect(isTalentUnlocked(humStr1!, { physical_damage_dealt: 3000 })).toBe(true);
    expect(isTalentUnlocked(hlStr1!, { physical_damage_dealt: 3000 })).toBe(false);
    expect(isTalentUnlocked(hlStr1!, { physical_armor_broken: 25 })).toBe(true);

    // Shared utility talents: 結緣 I (t_friend_1), 猴手 (t_spare_parts_1), 披戴 I (t_wear_1)
    expect(humanTalents.find(t => t.legacyId === 't_friend_1')?.name).toBe('結緣 I');
    expect(hlTalents.find(t => t.legacyId === 't_friend_1')?.name).toBe('結緣 I');
    expect(humanTalents.find(t => t.legacyId === 't_spare_parts_1')?.name).toBe('猴手');
    expect(hlTalents.find(t => t.legacyId === 't_spare_parts_1')?.name).toBe('猴手');

    // Shared synthesized talent with different synthesis pathway per race: 同袍 (t_synth_iron_ally)
    const humIronAlly = humanTalents.find(t => t.legacyId === 't_synth_iron_ally');
    const hlIronAlly = hlTalents.find(t => t.legacyId === 't_synth_iron_ally');
    expect(humIronAlly?.synthesizedFrom).toEqual([TALENTS_BY_ID.get('t_swarm_2')!.id, TALENTS_BY_ID.get('t_wear_1')!.id]);
    expect(hlIronAlly?.synthesizedFrom).toEqual([TALENTS_BY_ID.get('t_mountain_oath')!.id, TALENTS_BY_ID.get('t_wear_1')!.id]);
  });

  it('retrieves human talents correctly via helper and executes synthesis', () => {
    const humanTalents = getTalentsByRace('human');
    expect(humanTalents.length).toBeGreaterThanOrEqual(30);

    const humNames = humanTalents.map(t => t.name);
    expect(humNames).toContain('熟客 I');
    expect(humNames).toContain('熟客 II');
    expect(humNames).toContain('短兵');
    expect(humNames).toContain('決鬥者');
    expect(humNames).toContain('人情鏈');

    // Verify light weapon SBPM mutuality
    const lightBlade = humanTalents.find(t => t.name === '短兵');
    expect(lightBlade?.modifiers.slashDamageBonusRate).toBe(0.04);
    expect(lightBlade?.modifiers.pierceDamageBonusRate).toBe(0.04);
    expect(lightBlade?.modifiers.bluntDamageBonusRate).toBe(-0.06);

    const duelist = humanTalents.find(t => t.name === '決鬥者');
    expect(duelist?.modifiers.slashDamageBonusRate).toBe(0.08);
    expect(duelist?.modifiers.bluntDamageBonusRate).toBe(-0.12);
    expect(duelist?.modifiers.magicDamageBonusRate).toBe(-0.06);

    // Simulate synthesis of 行商
    const owned = ['t_bargain_1', 't_haggle_1', 'other_item'];
    const res = executeSynthesis(owned, 't_synth_merchant_peddler', humanTalents);
    expect(res.success).toBe(true);
    expect(res.newOwnedIds).toContain('t_synth_merchant_peddler');
    expect(res.newOwnedIds).not.toContain('t_bargain_1');
    expect(res.newOwnedIds).not.toContain('t_haggle_1');
  });

  it('retrieves highlander talents correctly and verifies all required items, renames, and absence of bonfire', () => {
    const hlTalents = getTalentsByRace('highlander');
    expect(hlTalents.length).toBeGreaterThanOrEqual(25);

    const hlNames = hlTalents.map(t => t.name);
    // Attribute naming convention check
    expect(hlNames).toContain('力量 I');
    expect(hlNames).toContain('體質 I');
    expect(hlNames).toContain('精神 I');
    expect(hlNames).toContain('敏捷 I');
    expect(hlNames).toContain('靈巧 I');

    // User-specified & Western allusion talent names check
    expect(hlNames).toContain('行腳');
    expect(hlNames).toContain('高原之錘');
    expect(hlNames).toContain('山盟之誓');
    expect(hlNames).toContain('體技心');
    expect(hlNames).toContain('發力');
    expect(hlNames).toContain('冬裔');
    expect(hlNames).toContain('披荊');
    expect(hlNames).toContain('精銳');
    expect(hlNames).toContain('祕聞');
    expect(hlNames).toContain('黑麵包');
    expect(hlNames).toContain('內觀法');
    expect(hlNames).toContain('破釜者');
    expect(hlNames).toContain('身體修練');
    expect(hlNames).toContain('當關');
    expect(hlNames).toContain('堅壁');
    expect(hlNames).toContain('駝獸');
    expect(hlNames).toContain('獵兵');
    expect(hlNames).toContain('盾牆');
    expect(hlNames).toContain('碎骨者');

    // Verify 精銳 modifier: (8 - partySize) * 2%
    const eliteTalent = hlTalents.find(t => t.name === '精銳');
    expect(eliteTalent?.modifiers.soloScalingPhysDefPerMissingAlly).toBe(0.02);
    expect(eliteTalent?.description).toContain('(8 - 隊伍人數) * 2%');

    // Verify 破釜者 heavy weapon mutuality (blunt + slash bonus, pierce penalty)
    const breakerTalent = hlTalents.find(t => t.name === '破釜者');
    expect(breakerTalent?.modifiers.bluntDamageBonusRate).toBe(0.06);
    expect(breakerTalent?.modifiers.slashDamageBonusRate).toBe(0.06);
    expect(breakerTalent?.modifiers.pierceDamageBonusRate).toBe(-0.06);
    expect(hlNames).toContain('行腳 II');
    expect(hlNames).toContain('高原之錘 II');
    expect(hlNames).toContain('山盟之誓 II');

    // Verify bonfire and 豪飲 were removed
    expect(hlNames.some(name => name.includes('篝火'))).toBe(false);
    expect(hlNames).not.toContain('豪飲');

    // Verify no extreme/permanent lockout penalties exist across MASTER_TALENTS
    for (const t of MASTER_TALENTS) {
      if (t.modifiers.penalty) {
        expect(t.modifiers.penalty).not.toContain('永遠');
        expect(t.modifiers.penalty).not.toContain('完全無法');
      }
    }

    // Test synthesis of 身體修練
    const owned = ['t_vit_2', 't_str_2', 't_wear_1', 't_pack_load'];
    const res = executeSynthesis(owned, 't_synth_heavy_frame', hlTalents);
    expect(res.success).toBe(true);
    expect(res.newOwnedIds).toContain('t_synth_heavy_frame');
    expect(res.newOwnedIds).not.toContain('t_vit_2');
    expect(res.newOwnedIds).not.toContain('t_str_2');
    expect(res.newOwnedIds).not.toContain('t_wear_1');
    expect(res.newOwnedIds).toContain('t_pack_load');
  });

  it('retrieves half_elf talents correctly and verifies bloodline branching and synthesis', () => {
    const heTalents = getTalentsByRace('half_elf');
    expect(heTalents.length).toBeGreaterThanOrEqual(25);

    const heNames = heTalents.map(t => t.name);
    // Shared attributes & cross-race talents
    expect(heNames).toContain('智力 I');
    expect(heNames).toContain('靈巧 III');
    expect(heNames).toContain('精神 II');
    expect(heNames).toContain('敏捷 II');
    expect(heNames).toContain('結緣 I');
    expect(heNames).toContain('封蠟 I');
    expect(heNames).toContain('祕聞');

    // Nature, medicine, and biology base talents (granularized I / II)
    expect(heNames).toContain('草本學');
    expect(heNames).toContain('草本學 II');
    expect(heNames).toContain('標本師');
    expect(heNames).toContain('標本師 II');
    expect(heNames).toContain('林間步');
    expect(heNames).toContain('林間步 II');
    expect(heNames).toContain('放血術');
    expect(heNames).toContain('放血術 II');
    expect(heNames).toContain('綠籬');
    expect(heNames).toContain('綠籬 II');
    expect(heNames).toContain('花語');
    expect(heNames).toContain('靈覺 I');
    expect(heNames).toContain('靈覺 II');
    expect(heNames).toContain('念動 I');
    expect(heNames).toContain('念動 II');
    expect(heNames).toContain('遠矚 I');
    expect(heNames).toContain('遠矚 II');
    expect(heNames).toContain('幽林步 I');
    expect(heNames).toContain('幽林步 II');
    expect(heNames).toContain('凝神 I');
    expect(heNames).toContain('凝神 II');

    // Exclusive synthesized talents with updated names
    expect(heNames).toContain('藥劑師');
    expect(heNames).toContain('共鳴');
    expect(heNames).toContain('長生種');
    expect(heNames).toContain('槲寄生');
    expect(heNames).toContain('入世');
    expect(heNames).toContain('導引');
    expect(heNames).toContain('巡林客');
    expect(heNames).toContain('幻影射手');
    expect(heNames).toContain('萬靈藥');
    expect(heNames).toContain('解剖學');

    // Verify zero token direct output (no direct foison bonus, replaced with workLastActionDropBonusRate)
    const panacea = heTalents.find(t => t.name === '萬靈藥');
    const anatomist = heTalents.find(t => t.name === '解剖學');
    expect(panacea?.modifiers.foisonContributionBonusRate).toBeUndefined();
    expect(anatomist?.modifiers.foisonContributionBonusRate).toBeUndefined();
    expect(anatomist?.modifiers.workLastActionDropBonusRate).toBe(0.15);

    // Test synthesis of 長生種 (consumes t_woodcraft and t_synth_nature_attunement, locking out 巡林客)
    const owned = ['t_synth_nature_attunement', 't_woodcraft', 't_int_2', 't_dex_2', 't_bloodletting'];
    const res = executeSynthesis(owned, 't_synth_atavism', heTalents);
    expect(res.success).toBe(true);
    expect(res.newOwnedIds).toContain('t_synth_atavism');
    expect(res.newOwnedIds).not.toContain('t_woodcraft');
  });

  it('retrieves halfling talents correctly and verifies flexibility, ranged sling, outlander, and fools luck', () => {
    const hfTalents = getTalentsByRace('halfling');
    expect(hfTalents.length).toBeGreaterThanOrEqual(25);

    const hfNames = hfTalents.map(t => t.name);
    // Shared attributes & cross-race talents
    expect(hfNames).toContain('敏捷 III');
    expect(hfNames).toContain('靈巧 III');
    expect(hfNames).toContain('幸運 III');
    expect(hfNames).toContain('智力 II');
    expect(hfNames).toContain('還價 I');
    expect(hfNames).toContain('點金手');
    expect(hfNames).toContain('替罪羊');
    expect(hfNames).toContain('審慎');
    expect(hfNames).toContain('猴手');
    expect(hfNames).toContain('黑麵包');
    expect(hfNames).toContain('九命貓');

    // Halfling base talents (granularized I / II)
    expect(hfNames).toContain('巧手');
    expect(hfNames).toContain('巧手 II');
    expect(hfNames).toContain('絆索');
    expect(hfNames).toContain('絆索 II');
    expect(hfNames).toContain('戲法');
    expect(hfNames).toContain('戲法 II');
    expect(hfNames).toContain('傳令');
    expect(hfNames).toContain('傳令 II');
    expect(hfNames).toContain('四葉草');
    expect(hfNames).toContain('偏財 I');
    expect(hfNames).toContain('偏財 II');
    expect(hfNames).toContain('走運');

    // Halfling exclusive synthesized talents with updated names & effects
    expect(hfNames).toContain('附魔劍');
    expect(hfNames).toContain('魔劍士');
    expect(hfNames).toContain('雜耍師');
    expect(hfNames).toContain('外鄉人');
    expect(hfNames).toContain('投石索');
    expect(hfNames).toContain('傻福');
    expect(hfNames).toContain('天眷者');
    expect(hfNames).not.toContain('設陷者');
    expect(hfNames).not.toContain('幸運兒');

    // Verify 投石索 ranged damage bonus (decoupled from dual-wield)
    const sling = hfTalents.find(t => t.name === '投石索');
    expect(sling?.modifiers.rangedDamageBonusRate).toBe(0.06);
    expect(sling?.modifiers.dualWieldDecayReductionRate).toBeUndefined();

    // Verify 傻福 converts downed ally bonus into evasion rate
    const foolsLuck = hfTalents.find(t => t.name === '傻福');
    expect(foolsLuck?.modifiers.evasionBonusRate).toBe(0.04);
    expect(foolsLuck?.modifiers.downedAllyEvasionBonusRate).toBe(0.03);

    // Test synthesis of 傻福
    const owned = ['t_luk_2', 't_agi_2', 't_self_pres_1', 't_sleight'];
    const res = executeSynthesis(owned, 't_synth_fools_luck', hfTalents);
    expect(res.success).toBe(true);
    expect(res.newOwnedIds).toContain('t_synth_fools_luck');
    expect(res.newOwnedIds).not.toContain('t_self_pres_1');
    expect(res.newOwnedIds).toContain('t_sleight');

    // Test 2-tier synthesis of 魔劍士 (requires 附魔劍)
    const spellbladeOwned = ['t_synth_rune_blade', 't_int_2', 't_versatile_1'];
    const sbRes = executeSynthesis(spellbladeOwned, 't_synth_spellblade', hfTalents);
    expect(sbRes.success).toBe(true);
    expect(sbRes.newOwnedIds).toContain('t_synth_spellblade');
    expect(sbRes.newOwnedIds).not.toContain('t_synth_rune_blade');
  });

  it('retrieves swamp_kin talents correctly and verifies environment token specialization and N/100000 hoarder defense scaling', () => {
    const skTalents = getTalentsByRace('swamp_kin');
    expect(skTalents.length).toBeGreaterThanOrEqual(25);

    const skNames = skTalents.map(t => t.name);
    // Shared attributes, commerce, and herbalism
    expect(skNames).toContain('精神 III');
    expect(skNames).toContain('體質 III');
    expect(skNames).toContain('智力 II');
    expect(skNames).toContain('力量 II');
    expect(skNames).toContain('還價 II');
    expect(skNames).toContain('討價 II');
    expect(skNames).toContain('點金手');
    expect(skNames).toContain('兌幣商');
    expect(skNames).toContain('金權');
    expect(skNames).toContain('草本學');
    expect(skNames).toContain('標本師');

    // Swamp Kin base talents (granularized I / II)
    expect(skNames).toContain('細鱗');
    expect(skNames).toContain('細鱗 II');
    expect(skNames).toContain('冷血');
    expect(skNames).toContain('冷血 II');
    expect(skNames).toContain('棲泥');
    expect(skNames).toContain('棲泥 II');
    expect(skNames).toContain('毒理');
    expect(skNames).toContain('毒理 II');
    expect(skNames).toContain('豎瞳');

    // Swamp Kin exclusive synthesized talents
    expect(skNames).toContain('潛蛟');
    expect(skNames).toContain('臥龍');
    expect(skNames).toContain('逆鱗');
    expect(skNames).toContain('巫醫');
    expect(skNames).toContain('守財奴');
    expect(skNames).toContain('沼巫');
    expect(skNames).toContain('大巫');
    expect(skNames).toContain('化蛟');
    expect(skNames).toContain('黑市商');
    expect(skNames).not.toContain('化外人');

    // Verify 守財奴 N / 100000 defense scaling up to +10%
    const hoarder = skTalents.find(t => t.name === '守財奴');
    expect(hoarder?.modifiers.silverDefenseScalingDenominator).toBe(100000);
    expect(hoarder?.modifiers.silverDefenseMaxBonusRate).toBe(0.10);
    expect(hoarder?.description).toContain('N / 100000');

    // Verify race-specific environment token specialization across races
    const mireDweller = skTalents.find(t => t.name === '棲泥');
    expect(mireDweller?.modifiers.favoredEnvironmentKeys).toEqual(['env_muddy_swamp', 'env_poison_gas']);
    const crouchingDragon = skTalents.find(t => t.name === '臥龍');
    expect(crouchingDragon?.modifiers.favoredEnvironmentKeys).toEqual(['env_muddy_swamp', 'env_poison_gas']);

    // Test synthesis of 臥龍 (synthesized from 潛蛟 + 冷血 II + 精神 III)
    const owned = ['t_synth_marsh_lurker', 't_cold_blooded_2', 't_spr_3', 't_scales'];
    const res = executeSynthesis(owned, 't_synth_crouching_dragon', skTalents);
    expect(res.success).toBe(true);
    expect(res.newOwnedIds).toContain('t_synth_crouching_dragon');
    expect(res.newOwnedIds).not.toContain('t_synth_marsh_lurker');
    expect(res.newOwnedIds).toContain('t_scales');
  });

  it('retrieves beast_kin talents correctly and verifies animal spirits, shamanic spellcaster chains, cute animal path, and 2-tier synthesis', () => {
    const bkTalents = getTalentsByRace('beast_kin');
    expect(bkTalents.length).toBeGreaterThanOrEqual(45);

    const bkNames = bkTalents.map(t => t.name);
    // 7 Animal Spirits (I / II stages)
    expect(bkNames).toContain('熊靈 I');
    expect(bkNames).toContain('熊靈 II');
    expect(bkNames).toContain('狼靈 I');
    expect(bkNames).toContain('狼靈 II');
    expect(bkNames).toContain('鷹靈 I');
    expect(bkNames).toContain('鷹靈 II');
    expect(bkNames).toContain('梟靈 I');
    expect(bkNames).toContain('梟靈 II');
    expect(bkNames).toContain('鹿靈 I');
    expect(bkNames).toContain('鹿靈 II');
    expect(bkNames).toContain('狐靈 I');
    expect(bkNames).toContain('狐靈 II');
    expect(bkNames).toContain('兔靈 I');
    expect(bkNames).toContain('兔靈 II');

    // Shamanic spellcaster granular base talents
    expect(bkNames).toContain('通靈 I');
    expect(bkNames).toContain('通靈 II');
    expect(bkNames).toContain('血契 I');
    expect(bkNames).toContain('血契 II');
    expect(bkNames).toContain('骨卜 I');
    expect(bkNames).toContain('骨卜 II');
    expect(bkNames).toContain('咒歌 I');
    expect(bkNames).toContain('咒歌 II');
    expect(bkNames).toContain('喚靈 I');
    expect(bkNames).toContain('喚靈 II');
    expect(bkNames).toContain('靈視');

    // Primal & Cute animal base talents
    expect(bkNames).toContain('嗅跡 I');
    expect(bkNames).toContain('嗅跡 II');
    expect(bkNames).toContain('利爪 I');
    expect(bkNames).toContain('利爪 II');
    expect(bkNames).toContain('討喜 I');
    expect(bkNames).toContain('討喜 II');
    expect(bkNames).toContain('撒嬌');
    expect(bkNames).toContain('絨尾');

    // Tier-1 & Tier-2 synthesized talents with updated names
    expect(bkNames).toContain('靈視之智');
    expect(bkNames).toContain('巫語者');
    expect(bkNames).toContain('蠱手');
    expect(bkNames).toContain('巫身');
    expect(bkNames).toContain('圖騰柱');
    expect(bkNames).toContain('降靈術');
    expect(bkNames).toContain('野性之魂');
    expect(bkNames).toContain('萬物之靈');
    expect(bkNames).toContain('夜獵者');
    expect(bkNames).toContain('沙漠之民');
    expect(bkNames).toContain('狂戰士');
    expect(bkNames).toContain('團寵');
    expect(bkNames).toContain('寵兒');

    // Verify 蠱手 & 巫身 effects
    const guShou = bkTalents.find(t => t.name === '蠱手');
    expect(guShou?.modifiers.intFromStrRatio).toBe(0.04);
    expect(guShou?.modifiers.magicDamageBonusRate).toBe(0.04);
    expect(guShou?.modifiers.penalty).toContain('近戰傷害降低 8%');

    const wuShen = bkTalents.find(t => t.name === '巫身');
    expect(wuShen?.modifiers.intFromStrRatio).toBe(0.08);
    expect(wuShen?.modifiers.magicDamageBonusRate).toBe(0.08);
    expect(wuShen?.modifiers.penalty).toContain('裝備武器基礎白值扣減 30%');

    // Test 2-tier Shaman synthesis chain: 通靈 I + 梟靈 I -> 靈視之智 -> + 狐靈 II + 喚靈 II -> 巫語者
    const initialOwned = ['t_channeling_1', 't_spirit_owl_1', 't_spirit_fox_2', 't_spirit_call_2'];
    const step1 = executeSynthesis(initialOwned, 't_synth_medium', bkTalents);
    expect(step1.success).toBe(true);
    expect(step1.newOwnedIds).toContain('t_synth_medium');

    const step2 = executeSynthesis(step1.newOwnedIds, 't_synth_wild_shaman', bkTalents);
    expect(step2.success).toBe(true);
    expect(step2.newOwnedIds).toEqual(['t_synth_wild_shaman']);
  });

  it('verifies talent counts and granularity standards across all 6 races', () => {
    const races: RaceType[] = ['human', 'highlander', 'half_elf', 'halfling', 'swamp_kin', 'beast_kin'];
    for (const r of races) {
      const list = getTalentsByRace(r);
      expect(list.length).toBeGreaterThanOrEqual(45);
      const synth = list.filter(t => t.synthesizedFrom || t.raceConfigs?.[r]?.synthesizedFrom);
      const tier2 = synth.filter(t => {
        const from = t.raceConfigs?.[r]?.synthesizedFrom || t.synthesizedFrom || [];
        return from.some(p => synth.some(s => s.id === p));
      });
      expect(tier2.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('verifies strict compliance with Zero Token Direct Output Protocol', () => {
    for (const t of MASTER_TALENTS) {
      expect(t.modifiers.mightContributionBonusRate).toBeUndefined();
      expect(t.modifiers.endurContributionBonusRate).toBeUndefined();
      expect(t.modifiers.mercyContributionBonusRate).toBeUndefined();
      expect(t.modifiers.awareContributionBonusRate).toBeUndefined();
      expect(t.modifiers.laborContributionBonusRate).toBeUndefined();
      expect(t.modifiers.foisonContributionBonusRate).toBeUndefined();
      expect(t.description).not.toContain('貢獻度');
      if (t.modifiers.penalty) {
        expect(t.modifiers.penalty).not.toContain('貢獻度');
      }
    }
  });

  it('verifies tier definition on all seeded talents and validates exclusive groups and passive passes', () => {
    for (const t of MASTER_TALENTS) {
      expect(t.tier).toBeDefined();
      expect([1, 2, 3, 'fusion']).toContain(t.tier);
    }

    // Highlander exclusive conversion: 力之美 vs 體技心
    const hlTalents = getTalentsByRace('highlander');
    const powerBeauty = hlTalents.find(t => t.name === '力之美');
    const bodyMind = hlTalents.find(t => t.legacyId === 't_hl_body_technique_mind');
    expect(powerBeauty?.exclusiveGroup).toBe('highlander_conversion');
    expect(bodyMind?.exclusiveGroup).toBe('highlander_conversion');

    // Half-Elf exclusive specialization: 身體研究 vs 元素親和
    const heTalents = getTalentsByRace('half_elf');
    const bodyResearch = heTalents.find(t => t.name === '身體研究');
    const elemAffinity = heTalents.find(t => t.name === '元素親和');
    expect(bodyResearch?.exclusiveGroup).toBe('half_elf_specialization');
    expect(elemAffinity?.exclusiveGroup).toBe('half_elf_specialization');

    // Halfling 5-way facets exclusive group
    const hfTalents = getTalentsByRace('halfling');
    const facets = hfTalents.filter(t => t.exclusiveGroup === 'halfling_facets');
    expect(facets.length).toBe(5);
    const facetNames = facets.map(t => t.name);
    expect(facetNames).toContain('千面-孤注');
    expect(facetNames).toContain('千面-捷徑');
    expect(facetNames).toContain('千面-巧合');
    expect(facetNames).toContain('千面-福壽');
    expect(facetNames).toContain('千面-謬思');

    // Beast-Kin 4-way mutually exclusive main animal spirits
    const bkTalents = getTalentsByRace('beast_kin');
    const mainSpirits = bkTalents.filter(t => t.exclusiveGroup === 'beast_kin_spirit');
    expect(mainSpirits.length).toBe(12); // 4 lines * 3 tiers
    const spiritNames = mainSpirits.map(t => t.name);
    expect(spiritNames).toContain('獵鷹');
    expect(spiritNames).toContain('蒼隼');
    expect(spiritNames).toContain('雷鳥');
    expect(spiritNames).toContain('猛犬');
    expect(spiritNames).toContain('群狼');
    expect(spiritNames).toContain('芬恩');
    expect(spiritNames).toContain('犀牛');
    expect(spiritNames).toContain('巨象');
    expect(spiritNames).toContain('貝希');
    expect(spiritNames).toContain('紅狐');
    expect(spiritNames).toContain('雪狐');
    expect(spiritNames).toContain('玉藻');

    // Passive passes: do not occupy slots
    const channelingPass = MASTER_TALENTS.find(t => t.legacyId === 't_channeling_pass');
    const thousandFaces = MASTER_TALENTS.find(t => t.legacyId === 't_halfling_thousand_faces');
    expect(channelingPass?.isPassivePass).toBe(true);
    expect(thousandFaces?.isPassivePass).toBe(true);

    const humTalents = getTalentsByRace('human');
    const effortTalents = humTalents.filter(t => t.legacyId?.startsWith('t_hum_effort_'));
    expect(effortTalents.length).toBe(7);
    for (const et of effortTalents) {
      expect(et.isPassivePass).toBe(true);
      expect(et.modifiers.expCostReductionRate).toBeDefined();
    }
  });
});
