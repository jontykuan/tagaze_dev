import { describe, it, expect } from 'vitest';
import { executeMcpTool } from './executor';
import { claimMuseToken } from './identity';
import { hashPassword } from '../utils/cryptoAuth';
import { createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from './testUtils';
import { REGIONAL_TOWN_NPC_ROSTER, REGIONAL_TOWNS } from '../../data/townNpcRoster';
import { SEEDED_FACILITIES } from '../../data/facilitiesAndNpcs';

describe('2-3 Regional Town NPCs (22 roster), visit_facility, service windows, and telemetry', () => {
  it('counts all 22 regional NPCs in telemetry and hides locked metadata in affordances', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('reg@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, 'MUSE_REG_KEY', ['MUSE_REG_KEY']);
    const createRes = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '區域旅人', race: 'human', gender: 'male' },
        { role: 'muse', museId },
        deps
      )
    );
    const charId = createRes.character.id as string;
    const caller = { role: 'muse' as const, museId, characterId: charId };

    // Telemetry includes both Ankala NPCs and all 22 regional NPCs
    const telRes = parseResult(await executeMcpTool('game_get_world_telemetry', {}, caller, deps));
    const expectedAnkala = SEEDED_FACILITIES.reduce((n, f) => n + (f.npcs?.length ?? 0), 0);
    expect(telRes.telemetry.regionalNpcCount).toBe(22);
    expect(telRes.telemetry.ankalaNpcCount).toBe(expectedAnkala);
    expect(telRes.telemetry.activeNpcCount).toBe(expectedAnkala + 22);

    // Fresh character: locked regional NPCs do NOT leak functionWindow/serviceActionType in affordances
    const affLocked = parseResult(await executeMcpTool('game_get_affordances', {}, caller, deps));
    for (const town of affLocked.regionalTowns) {
      expect(town.unlocked).toBe(false);
      for (const npc of town.npcs) {
        expect(npc.unlocked).toBe(false);
        expect(npc.functionWindow).toBeUndefined();
        expect(npc.serviceActionType).toBeUndefined();
      }
    }

    // Visiting locked regional town returns FACILITY_LOCKED (never FACILITY_NOT_FOUND)
    const lockedVisit = parseResult(
      await executeMcpTool('game_visit_facility', { facilityId: 'TW01003' }, caller, deps)
    );
    expect(lockedVisit.error).toBe('FACILITY_LOCKED');

    // Interacting with locked regional NPC returns REGION_LOCKED (never NOT_IMPLEMENTED)
    const lockedInteract = parseResult(
      await executeMcpTool('game_interact_npc', { npcId: 'NP51040', actionType: 'catalog_items' }, caller, deps)
    );
    expect(lockedInteract.error).toBe('REGION_LOCKED');

    // Unlock all three tiers (act_10010_06, act_10020_07, act_20000_01)
    await store.markActCompleted(charId, 'act_10010_06');
    await store.markActCompleted(charId, 'act_10020_07');
    await store.markActCompleted(charId, 'act_20000_01');

    // Every regional town is visitable without FACILITY_NOT_FOUND
    for (const town of REGIONAL_TOWNS) {
      const vRes = parseResult(
        await executeMcpTool('game_visit_facility', { facilityId: town.id }, caller, deps)
      );
      expect(vRes.success).toBe(true);
      expect(vRes.facility.id).toBe(town.id);
      expect(vRes.npcs.length).toBeGreaterThan(0);
    }

    // Every single one of the 11 functional regional NPCs executes its service window cleanly (zero NOT_IMPLEMENTED)
    const functionalNpcs = REGIONAL_TOWN_NPC_ROSTER.filter((n) => n.hasFunction && n.serviceActionType);
    expect(functionalNpcs.length).toBe(11);
    for (const npc of functionalNpcs) {
      const dlgRes = parseResult(
        await executeMcpTool('game_interact_npc', { npcId: npc.id }, caller, deps)
      );
      expect(dlgRes.success).toBe(true);
      const svc = dlgRes.services.find((s: any) => s.actionType === npc.serviceActionType);
      expect(svc?.callable).toBe(true);

      const svcRes = parseResult(
        await executeMcpTool('game_interact_npc', { npcId: npc.id, actionType: npc.serviceActionType }, caller, deps)
      );
      expect(svcRes.success).toBe(true);
      expect(svcRes.error).toBeUndefined();
    }

    // Can buy consumables at TW01003 (希歐司綠洲) via game_act(buy_item)
    const charBefore = (await store.getCharacterById(charId))!;
    charBefore.silver = 5000;
    await store.saveCharacter(charBefore);
    const oasisVisit = parseResult(
      await executeMcpTool('game_visit_facility', { facilityId: 'TW01003' }, caller, deps)
    );
    expect(oasisVisit.shopCatalog.length).toBeGreaterThan(0);
    const firstItemId = oasisVisit.shopCatalog[0].itemId as string;
    const buyRes = parseResult(
      await executeMcpTool('game_act', { action: 'buy_item', itemId: firstItemId, quantity: 1 }, caller, deps)
    );
    expect(buyRes.success).toBe(true);
  });
});
