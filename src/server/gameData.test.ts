import { describe, it, expect, beforeEach } from 'vitest';
import { server } from './index';
import { gameDataRepo } from './db/repository';

describe('Game Data & Database Migration Test Suite (DEMO Master)', () => {
  beforeEach(() => {
    gameDataRepo.resetAll();
  });

  describe('1. Quests & Story Acts (Prologue & Chapter 1 Dual Mainlines)', () => {
    it('should retrieve all master story acts (Prologue, Oasis Line, Forest Line)', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/game/acts'
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.success).toBe(true);
      expect(body.count).toBeGreaterThanOrEqual(35);
      expect(body.acts[0].id).toBe('act_10000_00');
      expect(body.acts.some((a: any) => a.id === 'act_10010_01')).toBe(true);
      expect(body.acts.some((a: any) => a.id === 'act_10020_01')).toBe(true);
    });

    it('should automatically dispatch Guild Congrats mail when completing Act 05', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/game/acts/complete',
        payload: {
          characterId: 'char_test_01',
          actId: 'act_10000_05'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.success).toBe(true);
      expect(body.completedActs).toContain('act_10000_05');

      // Check mails
      const mailRes = await server.inject({
        method: 'GET',
        url: '/api/game/mails/char_test_01'
      });
      const mailBody = JSON.parse(mailRes.payload);
      const congratsMail = mailBody.mails.find((m: any) => m.mailId === 'ML00003' || m.mailId === 'mail_guild_congrats');
      expect(congratsMail).toBeDefined();
      expect(congratsMail.mail.title).toContain('祝賀回歸');
    });
  });

  describe('2. Equipment Shop & Merchant Vendors (Issue 02)', () => {
    it('should retrieve facilities including weapon_armor_shop and noble_mansion', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/api/game/facilities?regionId=TW01001'
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      const facIds = body.facilities.map((f: any) => f.id);
      expect(facIds).toContain('FC00106');
      expect(facIds).toContain('FC00104');
      expect(facIds).toContain('FC00108');
    });

    it('should purchase equipment from shop and add to inventory', async () => {
      const buyRes = await server.inject({
        method: 'POST',
        url: '/api/game/shop/buy',
        payload: {
          characterId: 'char_test_01',
          itemId: 'WP02101',
          quantity: 1
        }
      });

      expect(buyRes.statusCode).toBe(200);
      const buyBody = JSON.parse(buyRes.payload);
      expect(buyBody.success).toBe(true);
      expect(buyBody.boughtItem.itemId).toBe('WP02101');
      expect(buyBody.totalPrice).toBe(450);

      const invRes = await server.inject({
        method: 'GET',
        url: '/api/game/inventory/char_test_01'
      });
      const invBody = JSON.parse(invRes.payload);
      expect(invBody.inventory.some((i: any) => i.itemId === 'WP02101')).toBe(true);
    });
  });

  describe('3. Skill Training Suite (Issue 03)', () => {
    it('should retrieve all master skills and train new skill', async () => {
      const skillsRes = await server.inject({
        method: 'GET',
        url: '/api/game/skills'
      });
      expect(skillsRes.statusCode).toBe(200);
      const skillsBody = JSON.parse(skillsRes.payload);
      expect(skillsBody.count).toBeGreaterThanOrEqual(12);

      const trainRes = await server.inject({
        method: 'POST',
        url: '/api/game/skills/train',
        payload: {
          characterId: 'char_test_01',
          skillId: 'SK30201'
        }
      });
      expect(trainRes.statusCode).toBe(200);
      const trainBody = JSON.parse(trainRes.payload);
      expect(trainBody.success).toBe(true);
      expect(trainBody.message).toContain('治療');
    });
  });

  describe('4. Sidequest State Machine & Pigeon Gang (Issue 04)', () => {
    it('should advance sidequest stage and track variables', async () => {
      const advanceRes = await server.inject({
        method: 'POST',
        url: '/api/game/sidequests/advance',
        payload: {
          characterId: 'char_test_01',
          questId: 'quest_pigeon_gang',
          nextStage: 4,
          variables: { token_handed: true }
        }
      });

      expect(advanceRes.statusCode).toBe(200);
      const advanceBody = JSON.parse(advanceRes.payload);
      expect(advanceBody.success).toBe(true);
      expect(advanceBody.progress.currentStage).toBe(4);
      expect(advanceBody.progress.variables.token_handed).toBe(true);

      const queryRes = await server.inject({
        method: 'GET',
        url: '/api/game/sidequests/char_test_01/quest_pigeon_gang'
      });
      const queryBody = JSON.parse(queryRes.payload);
      expect(queryBody.progress.currentStage).toBe(4);
    });
  });
});
