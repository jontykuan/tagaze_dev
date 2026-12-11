import { describe, it, expect, beforeEach } from 'vitest';
import { createTerminalStore } from '../mobile/store/terminalStore';
import { gameDataRepo } from './db/repository';
import { createCharacter, calculateAttributeUpgradeCost } from '../domain/character/character';

describe('TAGAZE 變異測試與安全防護測試套件 (Mutation & Security Test Suite)', () => {
  let store: ReturnType<typeof createTerminalStore>;

  beforeEach(() => {
    store = createTerminalStore();
    gameDataRepo.resetAll();
  });

  describe('1. 人為異常操作與狀態保護 (Human Anomaly & Edge Cases)', () => {
    it('異常加點：EXP 不足時應自動阻止溢出加點，不可變為負數', () => {
      store.character.exp = 10; // Only 10 EXP available
      store.resetStagedStats();

      // STR upgrade from 10 costs 10 * 10 = 100 EXP
      store.stageStatPoint('STR');
      expect(store.stagedStats['STR'] || 0).toBe(0); // Blocked
      expect(store.character.exp).toBe(10);
    });

    it('異常裝備技能：Lv.1 最多僅能配置 4 個戰術槽位，第 5 個應被安全攔截；Lv.5 解鎖第 5 個槽位', () => {
      store.character.level = 1;
      store.learnedSkills = [
        'SK10101',
        'SK10401',
        'SK40101',
        'SK20101',
        'SK30101'
      ];
      store.equippedSkills = [
        { skillId: 'SK10101', condition: '常駐執行', enabled: true },
        { skillId: 'SK10401', condition: '常駐執行', enabled: true },
        { skillId: 'SK40101', condition: '探索階段', enabled: true },
        { skillId: 'SK20101', condition: '敵人先攻 > 2', enabled: true }
      ];

      // Try equipping 5th skill at Lv.1
      store.equipSkill('SK30101');
      expect(store.equippedSkills.length).toBe(4);
      expect(store.equippedSkills.some(e => e.skillId === 'SK30101')).toBe(false);

      // Level up to Lv.5 alone does not unlock slot 5 (base slots locked at 4)
      store.character.level = 5;
      store.equipSkill('SK30101');
      expect(store.equippedSkills.length).toBe(4);

      // Talent liberation grants extra skill slot -> Slot 5 unlocked
      (store.character as any).extraSkillSlots = 1;
      store.equipSkill('SK30101');
      expect(store.equippedSkills.length).toBe(5);
      expect(store.equippedSkills.some(e => e.skillId === 'SK30101')).toBe(true);
    });

    it('異常技能裝備：未掌握的技能不可被裝備至戰術槽位', () => {
      store.learnedSkills = ['SK10101'];
      store.equippedSkills = [];

      store.equipSkill('SK40203'); // Unlearned thief skill
      expect(store.equippedSkills.length).toBe(0);
    });

    it('重複裝備防護：同一技能不可重複裝入多個槽位', () => {
      store.learnedSkills = ['SK10101'];
      store.equippedSkills = [{ skillId: 'SK10101', condition: '常駐執行', enabled: true }];

      store.equipSkill('SK10101');
      expect(store.equippedSkills.length).toBe(1);
    });

    it('異常購買防護：銀幣不足時不可完成道具購買或扣款', async () => {
      store.character.silver = 20;
      const success = await store.buyShopItem('WP02101', 1); // 450 silver
      expect(success).toBe(false);
      expect(store.character.silver).toBe(20);
    });

    it('重複領取郵件防護：已領取的郵件無法再次領取獎勵', async () => {
      const charId = store.character.id;
      const mailId = 'mail_welcome_01';

      const firstClaim = await gameDataRepo.claimMailReward(charId, mailId);
      expect(firstClaim.success).toBe(true);
      expect(firstClaim.rewardSilver).toBe(500);

      const secondClaim = await gameDataRepo.claimMailReward(charId, mailId);
      expect(secondClaim.success).toBe(false);
      expect(secondClaim.rewardSilver).toBe(0);
    });
  });

  describe('2. 輸入框注入攻擊與跳脫防護 (Input Sanitization & Injection Defense)', () => {
    it('IRC 聊天室：惡意 XSS 標籤與 Script 注入不會破壞訊息物件結構', () => {
      const maliciousScript = "<script>alert('pwned')</script><img src=x onerror=alert(1)>";
      const result = store.sendIrcMessage(maliciousScript, '攻擊者');
      expect(result).toBe(true);

      const lastMsg = store.messages[store.messages.length - 1];
      expect(lastMsg.content).toBe(maliciousScript);
      expect(typeof lastMsg.content).toBe('string');
      // In React Native / Text components, string children are safely treated as raw text literals
    });

    it('SQL 注入字串防護：角色名稱注入特殊引號與 DROP TABLE 指令', () => {
      const sqlInjectionName = "未知的冒險者'; DROP TABLE characters; --";
      const char = createCharacter(sqlInjectionName, 'human', 'noble');
      expect(char.name).toBe(sqlInjectionName);

      store.setCharacter(char);
      expect(store.character.name).toBe(sqlInjectionName);
    });

    it('空白與控制字元發言過濾：純空白訊息不應發送至 IRC', () => {
      const initialCount = store.messages.length;
      const result = store.sendIrcMessage('   \n\t   ');
      expect(result).toBe(false);
      expect(store.messages.length).toBe(initialCount);
    });
  });
});
