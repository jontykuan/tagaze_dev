import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import TestRenderer, { act } from 'react-test-renderer';
import { terminalStore } from '../../../../mobile/store/terminalStore';
import { PartyLobbyStage, LobbyMemberState } from './PartyLobbyStage';
import { SEEDED_COMMISSIONS } from '../../../../server/db/gameData';

describe('PartyLobbyStage Generic & Dynamic Member Rendering (Slice 04 Specifier)', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.character.name = '測試隊長';
    terminalStore.character.level = 5;
  });

  it('renders generic party with arbitrary dynamic members and zero hardcoded Hiruru', () => {
    const comm02 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40002')!;
    const customMembers: LobbyMemberState[] = [
      {
        id: 'player',
        name: '測試隊長',
        role: '隊長',
        isPlayer: true,
        isNpc: false,
        position: 'vanguard',
        phaseActions: { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] },
        level: 5
      },
      {
        id: 'friend_1',
        name: '阿爾弗雷德',
        role: '傭兵',
        isPlayer: false,
        isNpc: false,
        position: 'guerrilla',
        phaseActions: { 1: ['搜索'], 2: ['戰鬥'], 3: ['作業'] },
        level: 4
      },
      {
        id: 'friend_2',
        name: '卡蓮',
        role: '魔導士',
        isPlayer: false,
        isNpc: false,
        position: 'rearguard',
        phaseActions: { 1: ['支援'], 2: ['戰鬥'], 3: ['支援'] },
        level: 6
      }
    ];

    let renderer: any;
    act(() => {
      renderer = TestRenderer.create(
        <PartyLobbyStage
          currentCommission={comm02}
          initialMembers={customMembers}
          positionsQuota={{ vanguard: 1, guerrilla: 1, rearguard: 1, aider: 0 }}
        />
      );
    });

    const rootText = JSON.stringify(renderer.toJSON());

    // All 3 members rendered dynamically
    expect(rootText).toContain('測試隊長');
    expect(rootText).toContain('阿爾弗雷德');
    expect(rootText).toContain('卡蓮');
    expect(rootText).toContain('3/8 人');

    // Zero mentions of Hiruru in generic party
    expect(rootText).not.toContain('希魯魯');
  });

  it('dynamically loads story companion NPC from storyInjection when initialMembers not provided', () => {
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    let renderer: any;
    act(() => {
      renderer = TestRenderer.create(
        <PartyLobbyStage
          currentCommission={comm01}
          positionsQuota={{ vanguard: 1, aider: 1, guerrilla: 0, rearguard: 0 }}
        />
      );
    });

    const rootText = JSON.stringify(renderer.toJSON());

    // Story companion Hiruru resolved dynamically from storyInjection.requiredNpcIds
    expect(rootText).toContain('測試隊長');
    expect(rootText).toContain('希魯魯');
    expect(rootText).toContain('2/8 人');
  });
});
