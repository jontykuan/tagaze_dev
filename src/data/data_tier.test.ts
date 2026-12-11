import { describe, it, expect } from 'vitest';
import * as sharedData from './index';
import * as gameDataFacade from '../server/db/gameData';

describe('MnB Gauntlet: Shared Data Tier (src/data/) Verification', () => {
  it('1. exports all canonical game datasets from src/data/index', () => {
    expect(sharedData.SEEDED_QUEST_ACTS).toBeDefined();
    expect(sharedData.SEEDED_QUEST_ACTS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_REGIONS).toBeDefined();
    expect(sharedData.SEEDED_REGIONS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_FACILITIES).toBeDefined();
    expect(sharedData.SEEDED_FACILITIES.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_NPCS).toBeDefined();
    expect(sharedData.SEEDED_NPCS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_COMMISSIONS).toBeDefined();
    expect(sharedData.SEEDED_COMMISSIONS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_ITEMS).toBeDefined();
    expect(sharedData.SEEDED_ITEMS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_SKILLS).toBeDefined();
    expect(sharedData.SEEDED_SKILLS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_INCIDENTS).toBeDefined();
    expect(sharedData.SEEDED_INCIDENTS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_MAILS).toBeDefined();
    expect(sharedData.SEEDED_MAILS.length).toBeGreaterThan(0);

    expect(sharedData.SEEDED_FRIENDS).toBeDefined();
    expect(sharedData.SEEDED_FRIENDS.length).toBeGreaterThan(0);
  });

  it('2. ensures backward compatibility via gameData facade', () => {
    expect(gameDataFacade.SEEDED_QUEST_ACTS).toBe(sharedData.SEEDED_QUEST_ACTS);
    expect(gameDataFacade.SEEDED_FACILITIES).toBe(sharedData.SEEDED_FACILITIES);
    expect(gameDataFacade.SEEDED_NPCS).toBe(sharedData.SEEDED_NPCS);
    expect(gameDataFacade.SEEDED_ITEMS).toBe(sharedData.SEEDED_ITEMS);
    expect(gameDataFacade.SEEDED_SKILLS).toBe(sharedData.SEEDED_SKILLS);
  });

  it('3. validates numeric ID allocation invariants on master NPCs (5000 ~ 9999)', () => {
    sharedData.SEEDED_NPCS.forEach(n => {
      expect(n.numericId).toBeGreaterThanOrEqual(5000);
      expect(n.numericId).toBeLessThanOrEqual(9999);
    });
  });

  it('4. validates 13 body slots and equipment integrity', () => {
    const validSlots = [
      'head_top', 'head_mid', 'head_low',
      'body_upper', 'body_lower', 'body_inner',
      'feet', 'main_hand', 'off_hand',
      'earring', 'necklace', 'ring_l', 'ring_r'
    ];
    sharedData.SEEDED_ITEMS.forEach(item => {
      if (item.slot) {
        expect(validSlots).toContain(item.slot);
      }
    });
  });
});
