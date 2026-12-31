import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_ITEMS, SEEDED_FACILITIES, findMasterItem } from '../../server/db/gameData';

describe('Everyday Scenery (Gagarai & Zomi) Sidequest Full Spec Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('1. S1 (act_side_couple_01): Shop cold war and chalk line trigger', () => {
    terminalStore.setCurrentStoryActId('act_10103_01');
    expect(terminalStore.currentStoryActId).toBe('act_10103_01');

    terminalStore.handleStoryChoice('couple_quest_start');
    expect(terminalStore.completedActs).toContain('act_10103_01');
    expect(terminalStore.currentStoryActId).toBe('act_10103_02');
  });

  it('2. S2 (act_side_couple_02): Material validation requires 10 hard leather, 10 metal scraps, and 6 ant acid', () => {
    terminalStore.setCurrentStoryActId('act_10103_02');

    // Attempt delivery with empty inventory -> fails
    terminalStore.handleStoryChoice('deliver_couple_materials');
    expect(terminalStore.completedActs).not.toContain('act_10103_02');

    // Provide partial materials (only 5 leather, 5 scraps, 3 acid) -> fails
    terminalStore.grantNarrativeItems(['MT31005'], SEEDED_ITEMS, 5);
    terminalStore.grantNarrativeItems(['MT11004'], SEEDED_ITEMS, 5);
    terminalStore.grantNarrativeItems(['MT41005'], SEEDED_ITEMS, 3);
    terminalStore.handleStoryChoice('deliver_couple_materials');
    expect(terminalStore.completedActs).not.toContain('act_10103_02');

    // Add remaining required materials to reach 10, 10, 6
    terminalStore.grantNarrativeItems(['MT31005'], SEEDED_ITEMS, 5);
    terminalStore.grantNarrativeItems(['MT11004'], SEEDED_ITEMS, 5);
    terminalStore.grantNarrativeItems(['MT41005'], SEEDED_ITEMS, 3);

    expect(terminalStore.getItemQty('MT31005')).toBe(10);
    expect(terminalStore.getItemQty('MT11004')).toBe(10);
    expect(terminalStore.getItemQty('MT41005')).toBe(6);

    // Deliver materials -> succeeds!
    terminalStore.handleStoryChoice('deliver_couple_materials');
    expect(terminalStore.completedActs).toContain('act_10103_02');
    expect(terminalStore.currentStoryActId).toBe('act_10103_03');

    // 10 leather, 10 scrap, 6 acid consumed
    expect(terminalStore.getItemQty('MT31005')).toBe(0);
    expect(terminalStore.getItemQty('MT11004')).toBe(0);
    expect(terminalStore.getItemQty('MT41005')).toBe(0);
  });

  it('3. S3 & S4: Hand-crafted at Foca forge, Zomi tsundere resolution, rewards & blueprint unlock', () => {
    terminalStore.setCurrentStoryActId('act_10103_03');
    terminalStore.character.silver = 1000;
    terminalStore.character.exp = 0;

    // Advance through S3
    terminalStore.handleStoryChoice('deliver_bandolier_to_zomi');
    expect(terminalStore.completedActs).toContain('act_10103_03');
    expect(terminalStore.currentStoryActId).toBe('act_10103_04');

    // Complete S4
    terminalStore.setStoryNodeIndex(3);
    terminalStore.completeAct('act_10103_04');

    // Rewards & Flags verified
    expect(terminalStore.completedActs).toContain('act_10103_04');
    expect(terminalStore.character.silver).toBe(1300); // +300 silver
    expect(terminalStore.character.exp).toBe(150); // +150 exp
    expect(terminalStore.character.flags.gagarai_zomi_harmonious).toBe(true);
    expect(terminalStore.character.flags.foca_forge_armor_unlocked).toBe(true);

    // Blueprint received in inventory
    expect(terminalStore.inventory.some(i => i.itemId === 'MT81001')).toBe(true);
  });

  it('4. Equipment Schema: Field Bandolier is a HEAD_BOTTOM armor with AGI+2, DEX+1, no intrinsic traits, no M.DEF', () => {
    const bandolier = findMasterItem('AR03102');
    expect(bandolier).toBeDefined();
    expect(bandolier?.defaultSlot).toBe('頭下');
    expect(bandolier?.occupiesSlots).toEqual(['頭下']);
    expect(bandolier?.extraStat).toContain('AGI +2');
    expect(bandolier?.extraStat).toContain('DEX +1');
    expect(bandolier?.extraStat).not.toContain('魔防');
  });

  it('5. Post-quest: Foca blacksmith offers [防具鑄造] to forge Field Bandolier', () => {
    const blacksmith = SEEDED_FACILITIES.find(f => f.id === 'FC00103' || f.id === 'blacksmith');
    const foca = blacksmith?.npcs?.find(n => n.id === 'NP50050' || n.id === 'NP05005' || n.legacyId === 'NP05005' || n.id === 'foca');
    expect(foca?.services?.some(s => s.id === 'foca_forge_armor')).toBe(true);

    // Grant blueprint and materials for crafting
    if (!terminalStore.character.flags) terminalStore.character.flags = {};
    terminalStore.character.flags.foca_forge_armor_unlocked = true;
    terminalStore.grantNarrativeItems(['MT81001'], SEEDED_ITEMS, 1);
    terminalStore.grantNarrativeItems(['MT31005'], SEEDED_ITEMS, 10);
    terminalStore.grantNarrativeItems(['MT11004'], SEEDED_ITEMS, 10);
    terminalStore.grantNarrativeItems(['MT41005'], SEEDED_ITEMS, 5);

    // Execute craft
    terminalStore.handleStoryChoice('foca_craft_bandolier');

    // Successfully crafted Field Bandolier
    const bandolierItem = terminalStore.inventory.find(i => i.itemId === 'AR12101');
    expect(bandolierItem).toBeDefined();

    // Equip into 頭下 slot
    const equipSuccess = terminalStore.equipItemToSlot(bandolierItem!.id, '頭下');
    expect(equipSuccess).toBe(true);
    expect(bandolierItem?.isEquipped).toBe(true);
    expect(bandolierItem?.equippedSlot).toBe('頭下');
  });
});
