import { describe, it, expect } from 'vitest';
import { worldRepo } from './WorldRepository';
import { TOWN_ID, FACILITY_TYPE, NPC_ID, QUEST_ACT_ID } from './constants';
import { CHAPTER_1_ACTS, createStoryEngine, advanceStory } from '../story/engine';
import { SEEDED_ITEMS, SEEDED_SKILLS, SEEDED_COMMISSIONS, SEEDED_REGIONS, SEEDED_FACILITIES, findMasterItem } from '../../data/index';

describe('Chapter 1 World Expansion & Story System Test Suite', () => {
  it('should verify all newly added constants are properly registered', () => {
    expect(TOWN_ID.SIOS_OASIS).toBe(1003);
    expect(TOWN_ID.QILUYA_FORTRESS).toBe(1004);
    expect(FACILITY_TYPE.OASIS_WATER_HUB).toBe(109);
    expect(FACILITY_TYPE.CARAVAN_MARKET).toBe(110);
    expect(FACILITY_TYPE.FORTRESS_OUTPOST).toBe(111);
    expect(FACILITY_TYPE.WOOD_FORGE).toBe(112);
    expect(FACILITY_TYPE.SEWER_BLACK_MARKET).toBe(113);
    expect(NPC_ID.HACHI).toBe(5011);
    expect(NPC_ID.MIRA).toBe(5012);
    expect(NPC_ID.CELINE).toBe(5013);
    expect(NPC_ID.KURT).toBe(5014);
    expect(NPC_ID.QUINBY).toBe(5015);
    expect(NPC_ID.KEMENTA).toBe(5016);
    expect(NPC_ID.MUMU).toBe(5017);
    expect(NPC_ID.GERMIEN).toBe(5018);
  });

  it('should verify Sios Oasis and Qiluya Fortress exist in WorldRepository', () => {
    const sios = worldRepo.getTown(TOWN_ID.SIOS_OASIS);
    expect(sios).toBeDefined();
    expect(sios?.name).toContain('希歐司綠洲');
    expect(sios?.facilities.length).toBe(4);

    const qiluya = worldRepo.getTown(TOWN_ID.QILUYA_FORTRESS);
    expect(qiluya).toBeDefined();
    expect(qiluya?.name).toContain('森之城寨祈魯雅');
    expect(qiluya?.facilities.length).toBe(4);
  });

  it('should verify dynamic presence rules for Celine and Kurt across acts', () => {
    // Act 201: Celine is in Ankala Training Ground
    const celineAct201 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.ANKALA_CITY,
      FACILITY_TYPE.TRAINING_GROUND,
      QUEST_ACT_ID.ACT_201
    );
    expect(celineAct201.some(n => n.id === NPC_ID.CELINE)).toBe(true);

    // Act 00: Celine, Kurt, and Quinby MUST NOT appear
    const trainingAct00 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.ANKALA_CITY,
      FACILITY_TYPE.TRAINING_GROUND,
      'act_10000_00'
    );
    expect(trainingAct00.some(n => n.id === NPC_ID.CELINE)).toBe(false);

    const tavernAct00 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.ANKALA_CITY,
      FACILITY_TYPE.TAVERN,
      'act_10000_00'
    );
    expect(tavernAct00.some(n => n.id === NPC_ID.KURT)).toBe(false);
    expect(tavernAct00.some(n => n.id === NPC_ID.QUINBY)).toBe(false);

    // Act 203: Celine moves to Qiluya Fortress Outpost
    const celineAct203 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.QILUYA_FORTRESS,
      FACILITY_TYPE.FORTRESS_OUTPOST,
      QUEST_ACT_ID.ACT_203
    );
    expect(celineAct203.some(n => n.id === NPC_ID.CELINE)).toBe(true);

    // Kurt is in Ankala Tavern during Act 201
    const kurtAct201 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.ANKALA_CITY,
      FACILITY_TYPE.TAVERN,
      QUEST_ACT_ID.ACT_201
    );
    expect(kurtAct201.some(n => n.id === NPC_ID.KURT)).toBe(true);

    // Kurt moves to Qiluya Outpost in Act 203
    const kurtAct203 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.QILUYA_FORTRESS,
      FACILITY_TYPE.FORTRESS_OUTPOST,
      QUEST_ACT_ID.ACT_203
    );
    expect(kurtAct203.some(n => n.id === NPC_ID.KURT)).toBe(true);
  });

  it('should verify Foca muscle-onee persona and custom skills', () => {
    const foca = worldRepo.getNpc(NPC_ID.FOCA);
    expect(foca).toBeDefined();
    expect(foca?.roleTitle).toBe('鍛造大師');
    expect(foca?.defaultDialogue).toContain('討厭啦～');

    // 壞甲擊
    const armorBreak = SEEDED_SKILLS.find(s => s.id === 'SK10404');
    expect(armorBreak).toBeDefined();
    expect(armorBreak?.name).toBe('壞甲擊');
    expect(armorBreak?.trainer).toContain('佛卡');
    expect(armorBreak?.tokenEffect).toContain('強勢');
  });

  it('should verify Sister Mumu and Pipigang NPCs and skills', () => {
    const mumu = worldRepo.getNpc(NPC_ID.MUMU);
    expect(mumu).toBeDefined();
    expect(mumu?.name).toBe('穆姆修女');
    expect(mumu?.defaultDialogue).toContain('黑麥酒');

    const mumuSkill = SEEDED_SKILLS.find(s => s.id === 'SK30207');
    expect(mumuSkill).toBeDefined();
    expect(mumuSkill?.name).toBe('恩典');
    expect(mumuSkill?.category).toBe('support');

    const kementa = worldRepo.getNpc(NPC_ID.KEMENTA);
    expect(kementa).toBeDefined();
    expect(kementa?.name).toBe('克門答');

    const germien = worldRepo.getNpc(NPC_ID.GERMIEN);
    expect(germien).toBeDefined();
    expect(germien?.name).toBe('傑米恩');
    expect(germien?.defaultDialogue).toContain('大理石線之外');
  });

  it('should verify all Chapter 1 Main and Side Story Acts can be progressed', () => {
    const actsToTest = [
      'act_101', 'act_102', 'act_103',
      'act_201', 'act_202', 'act_203',
      'act_300',
      'side_pipi', 'side_mumu', 'side_couple', 'side_foca'
    ];

    for (const actId of actsToTest) {
      const script = CHAPTER_1_ACTS[actId];
      expect(script).toBeDefined();
      expect(script.nodes.length).toBeGreaterThan(0);

      let state = createStoryEngine(script);
      expect(state.isCompleted).toBe(false);

      while (!state.isCompleted) {
        state = advanceStory(state);
      }
      expect(state.isCompleted).toBe(true);
    }
  });

  it('should verify seeded database contains all new items, commissions, and regions', () => {
    const desertCloak = findMasterItem('AR03101');
    expect(desertCloak).toBeDefined();

    const desertCommission = SEEDED_COMMISSIONS.find(c => c.id === 'CM40006');
    expect(desertCommission).toBeDefined();
    expect(desertCommission?.title).toContain('失蹤商隊調查');

    const forestCommission = SEEDED_COMMISSIONS.find(c => c.id === 'CM40007');
    expect(forestCommission).toBeDefined();
    expect(forestCommission?.title).toContain('異常魔力之源');

    const siosRegion = SEEDED_REGIONS.find(r => r.id === 'TW01003' || r.id === 'sios_oasis');
    expect(siosRegion).toBeDefined();
    expect(siosRegion?.name).toBe('希歐司綠洲');
  });

  it('should verify terminalStore seamless progression for Chapter 1 Oasis line (act_10010_01 to act_10010_06)', async () => {
    const { terminalStore } = await import('../../mobile/store/terminalStore.js');
    
    // Set up initial state at act_10010_01
    terminalStore.currentStoryActId = 'act_10010_01';
    terminalStore.completedActs = [];
    
    // Complete act_10010_01 -> should transition to act_10010_02
    terminalStore.completeAct('act_10010_01');
    expect(terminalStore.currentStoryActId).toBe('act_10010_02');
    
    // Complete act_10010_02 -> should transition to act_10010_03
    terminalStore.completeAct('act_10010_02');
    expect(terminalStore.currentStoryActId).toBe('act_10010_03');
    
    // Complete act_10010_03 -> should transition to act_10010_04
    terminalStore.completeAct('act_10010_03');
    expect(terminalStore.currentStoryActId).toBe('act_10010_04');
    
    // Complete act_10010_04 -> should transition to act_10010_05
    terminalStore.completeAct('act_10010_04');
    expect(terminalStore.currentStoryActId).toBe('act_10010_05');

    // Complete act_10010_05 -> should transition to act_10010_06
    terminalStore.completeAct('act_10010_05');
    expect(terminalStore.currentStoryActId).toBe('act_10010_06');
  });

  it('should verify Sanctuary, Mansion, and Kaidra appear only after prologue completion (act_01)', () => {
    // In act_00 (Prologue): Kaidra should NOT be present in Training Ground
    const npcsInTrainingAct00 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.ANKALA_CITY,
      FACILITY_TYPE.TRAINING_GROUND,
      'act_10000_00'
    );
    expect(npcsInTrainingAct00.some(n => n.id === NPC_ID.LEMEI)).toBe(true);
    expect(npcsInTrainingAct00.some(n => n.id === NPC_ID.KAIDRA)).toBe(false);

    // In act_01 (After Prologue): Kaidra appears in Training Ground
    const npcsInTrainingAct01 = worldRepo.getPresentNpcsInFacility(
      TOWN_ID.ANKALA_CITY,
      FACILITY_TYPE.TRAINING_GROUND,
      'act_10000_01'
    );
    expect(npcsInTrainingAct01.some(n => n.id === NPC_ID.KAIDRA)).toBe(true);

    // Check facility requiredAct specifications
    const sanctuary = SEEDED_FACILITIES.find((f: any) => f.id === 'FC00108' || f.id === 'sanctuary');
    const nobleMansion = SEEDED_FACILITIES.find((f: any) => f.id === 'FC00107' || f.id === 'noble_mansion');
    expect(sanctuary?.requiredAct).toBe('act_10000_01');
    expect(nobleMansion?.requiredAct).toBe('act_10000_01');
  });
});

