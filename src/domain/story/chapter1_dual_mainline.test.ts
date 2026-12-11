import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS, SEEDED_COMMISSIONS, SEEDED_ITEMS } from '../../server/db/gameData';
import { worldRepo } from '../world/WorldRepository';
import { evaluateEventLock } from '../event/eventLock';
import { getDesertRescueSpawnMatrix, getForestTrackingSpawnMatrix } from '../world/tokens/index';
import { TOWN_ID, FACILITY_TYPE } from '../world/constants';

describe('Chapter 1 Dual Mainlines (Oasis & Forest) & Stronghold Unlocks', () => {
  it('should include Prologue Acts (act_00 to act_05) with forum switch in act_05', () => {
    const act05 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_05');
    expect(act05).toBeDefined();
    expect(act05?.title).toContain('道具買賣與論壇拍賣');

    const forumNode = act05?.nodes.find(n => n.eventLock?.condition?.type === 'SWITCH_TAB');
    expect(forumNode).toBeDefined();
    expect((forumNode?.eventLock?.condition as any)?.tabName).toBe('forum');
  });

  it('should include all 6 Oasis Line Acts (act_10010_01 to act_10010_06)', () => {
    const oasisActs = SEEDED_QUEST_ACTS.filter(a => a.id.startsWith('act_10010_'));
    expect(oasisActs.length).toBe(6);

    const actOasis01 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10010_01');
    expect(actOasis01?.summary).toContain('哈奇');

    const actOasis06 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10010_06');
    expect(actOasis06?.title).toContain('綠洲甘霖與商路開通');
  });

  it('should include all 7 Forest Line Acts (act_10020_01 to act_10020_07)', () => {
    const forestActs = SEEDED_QUEST_ACTS.filter(a => a.id.startsWith('act_10020_'));
    expect(forestActs.length).toBe(7);

    const actForest01 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10020_01');
    expect(actForest01?.title).toContain('佐咪的疑雲');

    const actForest03 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10020_03');
    expect(actForest03?.title).toContain('三十菌菇');

    const actForest07 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10020_07');
    expect(actForest07?.title).toContain('庫爾特');
    expect(actForest07?.summary).toContain('森之城寨');
  });

  it('should properly configure comm_oasis_rescue and comm_forest_tracking in SEEDED_COMMISSIONS', () => {
    const oasisComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40101');
    expect(oasisComm).toBeDefined();
    expect(oasisComm?.title).toBe('飛沙走石！沙漠大搜救');
    expect(oasisComm?.phases?.length).toBe(5);
    expect(oasisComm?.storyInjection?.requiredNpcIds).toContain('NP05007');
    expect(oasisComm?.isOneTimeStory).toBe(true);

    const forestComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40102');
    expect(forestComm).toBeDefined();
    expect(forestComm?.title).toBe('饒不了你！偷偷摸摸大作戰');
    expect(forestComm?.phases?.length).toBe(6);
    expect(forestComm?.storyInjection?.requiredNpcIds).toContain('NP05009');
    expect(forestComm?.storyInjection?.requiredNpcIds).toContain('NP05001');
    expect(forestComm?.isOneTimeStory).toBe(true);
  });

  it('should verify 5-phase 7-tick Desert Rescue and 6-phase 10-tick Forest Tracking spawn matrixes', () => {
    const desertMatrix = getDesertRescueSpawnMatrix();
    expect(desertMatrix.length).toBe(7);
    expect(desertMatrix[4].monsters.some(m => m.name === '黑蠍')).toBe(true);
    expect(desertMatrix[4].monsters.some(m => m.name === '沙蟲')).toBe(true);

    const forestMatrix = getForestTrackingSpawnMatrix();
    expect(forestMatrix.length).toBe(10);
    expect(forestMatrix[6].monsters.some(m => m.name === '古樹妖')).toBe(true);
  });

  it('should evaluate dynamic NPC presence for Barney at Training Ground during act_forest_03', () => {
    // In act_forest_03, Barney is in Training Ground
    const trainingNpcs = worldRepo.getPresentNpcsInFacility(TOWN_ID.ANKALA_CITY, FACILITY_TYPE.TRAINING_GROUND, 'act_10020_03');
    expect(trainingNpcs.some(n => n.stringKey === 'barney')).toBe(true);

    // In act_02, Barney is in Tavern
    const tavernNpcs = worldRepo.getPresentNpcsInFacility(TOWN_ID.ANKALA_CITY, FACILITY_TYPE.TAVERN, 'act_10000_02');
    expect(tavernNpcs.some(n => n.stringKey === 'barney')).toBe(true);
  });

  it('should evaluate event locks for gathering 30 mushrooms in act_forest_03', () => {
    const actForest03 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10020_03');
    const mushroomLock = actForest03?.nodes[1].eventLock;
    expect(mushroomLock).toBeDefined();

    const mockCtxWithoutMushrooms = {
      inventory: [{ itemId: 'MT21006', quantity: 10 }]
    } as any;

    const resultLocked = evaluateEventLock(mushroomLock, mockCtxWithoutMushrooms);
    expect(resultLocked.isLocked).toBe(true);

    const mockCtxWith30Mushrooms = {
      inventory: [{ itemId: 'MT21006', quantity: 30 }]
    } as any;

    const resultUnlocked = evaluateEventLock(mushroomLock, mockCtxWith30Mushrooms);
    expect(resultUnlocked.isLocked).toBe(false);
  });

  it('should register all new quest items in SEEDED_ITEMS', () => {
    const itemIds = SEEDED_ITEMS.map(i => i.id);
    expect(itemIds).toContain('QT91011');
    expect(itemIds).toContain('QT91012');
    expect(itemIds).toContain('CS91001');
    expect(itemIds).toContain('QT91001');
    expect(itemIds).toContain('AR11101');
    expect(itemIds).toContain('MT21006');
    expect(itemIds).toContain('MT21007');
    expect(itemIds).toContain('MT11003');
  });
});
