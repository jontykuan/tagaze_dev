import { describe, it, expect } from 'vitest';
import {
  checkHiruruRescueCompleted,
  checkHiruruRescueStage,
  filterVisibleCommissions,
  CommissionGatingContext
} from './commissionGating';

describe('Commission Gating Logic', () => {
  const mockCommissions = [
    { id: 'CM40001', isOneTimeStory: true, title: '緊急緊急！希魯魯大救援！' },
    { id: 'CM40002', isOneTimeStory: false, title: '安迦羅地下渠 (暗溝)：溝鼠與淤泥清理' },
    { id: 'CM40003', isOneTimeStory: false, title: '薄霧森林：魔力結晶採集' },
    { id: 'CM40305', isOneTimeStory: true, title: '暗渠穿行護衛' },
  ];

  it('hides all commissions when character is prior to Act 04 Node 5 (fresh character or early tutorial)', () => {
    const ctx: CommissionGatingContext = {
      completedCommissionIds: [],
      completedActs: [],
      currentStoryActId: 'act_10000_00',
      currentStoryNodeIndex: 0,
    };
    expect(checkHiruruRescueCompleted(ctx)).toBe(false);
    expect(checkHiruruRescueStage(ctx)).toBe(false);
    expect(filterVisibleCommissions(mockCommissions, ctx)).toEqual([]);
  });

  it('hides all commissions when in Act 04 but before Node 5', () => {
    const ctx: CommissionGatingContext = {
      completedCommissionIds: [],
      completedActs: ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03'],
      currentStoryActId: 'act_10000_04',
      currentStoryNodeIndex: 4,
    };
    expect(checkHiruruRescueCompleted(ctx)).toBe(false);
    expect(checkHiruruRescueStage(ctx)).toBe(false);
    expect(filterVisibleCommissions(mockCommissions, ctx)).toEqual([]);
  });

  it('exposes ONLY CM40001 when at Act 04 Node 5+ (Hiruru rescue stage)', () => {
    const ctx: CommissionGatingContext = {
      completedCommissionIds: [],
      completedActs: ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03'],
      currentStoryActId: 'act_10000_04',
      currentStoryNodeIndex: 6,
    };
    expect(checkHiruruRescueCompleted(ctx)).toBe(false);
    expect(checkHiruruRescueStage(ctx)).toBe(true);
    const visible = filterVisibleCommissions(mockCommissions, ctx);
    expect(visible).toHaveLength(1);
    expect(visible[0].id).toBe('CM40001');
  });

  it('unlocks repeatable commissions and excludes one-time story commissions after completing CM40001', () => {
    const ctx: CommissionGatingContext = {
      completedCommissionIds: ['CM40001'],
      completedActs: ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04'],
      currentStoryActId: 'act_10000_05',
      currentStoryNodeIndex: 0,
    };
    expect(checkHiruruRescueCompleted(ctx)).toBe(true);
    expect(checkHiruruRescueStage(ctx)).toBe(false);
    const visible = filterVisibleCommissions(mockCommissions, ctx);
    expect(visible.map(c => c.id)).toEqual(['CM40002', 'CM40003']);
    // CM40001 and CM40305 are excluded because isOneTimeStory: true
    expect(visible.some(c => c.id === 'CM40305')).toBe(false);
    expect(visible.some(c => c.id === 'CM40001')).toBe(false);
  });

  it('unlocks repeatable commissions when act_10000_04 is in completedActs', () => {
    const ctx: CommissionGatingContext = {
      completedCommissionIds: [],
      completedActs: ['act_10000_04'],
      currentStoryActId: 'act_10010_01',
      currentStoryNodeIndex: 1,
    };
    expect(checkHiruruRescueCompleted(ctx)).toBe(true);
    const visible = filterVisibleCommissions(mockCommissions, ctx);
    expect(visible.map(c => c.id)).toEqual(['CM40002', 'CM40003']);
  });
});
