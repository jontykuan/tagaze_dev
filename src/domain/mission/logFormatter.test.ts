import { describe, it, expect } from 'vitest';
import { GenericLogFormatter } from './logFormatter';
import type { MissionLogEvent } from './missionLogEvent';

describe('Slice 01: GenericLogFormatter (Specifier Phase - Red Test)', () => {
  it('formats COMBAT_ATTACK event deterministically', () => {
    const event: MissionLogEvent = {
      id: 'evt_1',
      tick: 1,
      phaseIndex: 1,
      phaseName: '移動',
      type: 'COMBAT_ATTACK',
      actorId: 'c1',
      actorName: '先鋒艾文',
      targetName: '沙漠毒蠍',
      damage: 45,
      marksGained: { might: 1 }
    };
    const line = GenericLogFormatter.format(event);
    expect(line).toBe('[戰鬥技能] [先鋒艾文] 發動重創戰術擊中【沙漠毒蠍】造成 45 傷害！產出 1 枚【強勢】標記。');
  });

  it('formats SUPPORT_HEAL event deterministically', () => {
    const event: MissionLogEvent = {
      id: 'evt_2',
      tick: 1,
      phaseIndex: 1,
      phaseName: '移動',
      type: 'SUPPORT_HEAL',
      actorId: 'c2',
      actorName: '祭司賽蓮娜',
      targetName: '先鋒艾文',
      healAmount: 50,
      marksGained: { mercy: 1 }
    };
    const line = GenericLogFormatter.format(event);
    expect(line).toBe('[支援] [祭司賽蓮娜] 施放【急救包紮】為【先鋒艾文】恢復 50 HP！產出 1 枚【慈愛】標記。');
  });

  it('formats SEARCH_STRIP_INITIATIVE event deterministically', () => {
    const event: MissionLogEvent = {
      id: 'evt_3',
      tick: 1,
      phaseIndex: 1,
      phaseName: '移動',
      type: 'SEARCH_STRIP_INITIATIVE',
      actorId: 'c3',
      actorName: '斥候莉法',
      damage: 2, // stripped count
      marksGained: { vigilance: 2 }
    };
    const line = GenericLogFormatter.format(event);
    expect(line).toBe('[搜索] [斥候莉法] 發動【尋敵洞察】成功卸除 2 隻敵對先攻狀態！產出 2 枚【警醒】標記。');
  });

  it('formats SEARCH_REVEAL event deterministically', () => {
    const event: MissionLogEvent = {
      id: 'evt_4',
      tick: 1,
      phaseIndex: 1,
      phaseName: '移動',
      type: 'SEARCH_REVEAL',
      actorId: 'c3',
      actorName: '斥候莉法',
      targetName: '奔馳狂兔',
      revealedTokenKind: 'monster'
    };
    const line = GenericLogFormatter.format(event);
    expect(line).toBe('[搜索揭開] [斥候莉法] 撥開迷霧，揭示隱藏敵對【奔馳狂兔】！');
  });

  it('formats COMBAT_PREEMPTIVE event deterministically', () => {
    const event: MissionLogEvent = {
      id: 'evt_5',
      tick: 1,
      phaseIndex: 1,
      phaseName: '移動',
      type: 'COMBAT_PREEMPTIVE',
      actorId: 'm1',
      actorName: '狂暴蜥蜴',
      targetName: '先鋒艾文',
      damage: 20,
      absorbedDamage: 10,
      marksGained: { endurance: 1 }
    };
    const line = GenericLogFormatter.format(event);
    expect(line).toBe('[戰鬥先攻] 敵對【狂暴蜥蜴】趁隙發動先攻突襲！【先鋒艾文】(前衛防線) 承受 20 傷害 (護甲吸收 10)，產出 1 枚【忍耐】標記。');
  });

  it('formats WORK_HARVEST event deterministically', () => {
    const event: MissionLogEvent = {
      id: 'evt_6',
      tick: 2,
      phaseIndex: 2,
      phaseName: '任務',
      type: 'WORK_HARVEST',
      actorId: 'c4',
      actorName: '工匠索林',
      detail: '常規作業採集',
      marksGained: { diligence: 2 }
    };
    const line = GenericLogFormatter.format(event);
    expect(line).toBe('[作業採集] [工匠索林] 順利完成常規作業採集，產出 2 枚【勤勞】標記！');
  });
});
