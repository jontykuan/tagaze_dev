import { describe, it, expect } from 'vitest';
import {
  computeFit,
  scopeFitSummary,
  computeApplicantFit,
  findCommissionForDestination,
  type FitSummary
} from './fit';
import type { Party } from '../../domain/mission/types';

function makeParty(overrides: Partial<Party> = {}): Party {
  return {
    id: 'party_fit_1',
    leaderId: 'char_leader',
    destination: '綠洲外圍',
    status: 'recruiting',
    rule: {
      type: 'open',
      departureRule: 'manual_by_leader',
      maxMembers: 8,
      requiredRoles: { vanguard: 1, scout: 1 }
    },
    members: [
      { characterId: 'char_leader', name: '隊長', role: 'vanguard', isLeader: true },
      { characterId: 'char_member', name: '隊員', role: 'scout', isLeader: false }
    ],
    pendingApplicants: [],
    createdAt: new Date().toISOString()
  } as unknown as Party;
}

const MEMBERS = [
  { characterId: 'char_leader', name: '隊長', role: 'vanguard', level: 5 },
  { characterId: 'char_member', name: '隊員', role: 'scout', level: 5 }
];

describe('fit (Step 6 division fit, K 2026-12-11 11:01)', () => {
  it('role coverage: covered when every required role is assigned', () => {
    const summary = computeFit(
      makeParty(),
      [
        { characterId: 'char_leader', role: 'vanguard' },
        { characterId: 'char_member', role: 'scout' }
      ],
      MEMBERS
    );
    expect(summary.scope).toBe('party');
    expect(summary.requirements).toEqual([
      { id: 'role:vanguard', label: '前鋒至少 1 名', coverage: 'covered', note: '已有 1 名，滿足' },
      { id: 'role:scout', label: '斥候至少 1 名', coverage: 'covered', note: '已有 1 名，滿足' }
    ]);
    // 不含成功率、不預告分支。
    expect(JSON.stringify(summary)).not.toContain('成功率');
    expect(summary.members).toHaveLength(2);
    expect(summary.members?.[0].fills).toEqual(['role:vanguard']);
    expect(summary.members?.[1].fills).toEqual(['role:scout']);
  });

  it('role coverage: partial and uncovered with gap notes', () => {
    const summary = computeFit(
      makeParty(),
      [
        { characterId: 'char_leader', role: 'vanguard' },
        { characterId: 'char_member', role: 'vanguard' }
      ],
      MEMBERS
    );
    const scout = summary.requirements.find((r) => r.id === 'role:scout');
    expect(scout?.coverage).toBe('uncovered');
    expect(scout?.note).toBe('尚缺 1 名');
    const party2 = makeParty();
    (party2.rule.requiredRoles as Record<string, number>) = { vanguard: 2, scout: 1 };
    const partial = computeFit(
      party2,
      [
        { characterId: 'char_leader', role: 'vanguard' },
        { characterId: 'char_member', role: 'scout' }
      ],
      MEMBERS
    );
    const vg = partial.requirements.find((r) => r.id === 'role:vanguard');
    expect(vg?.coverage).toBe('partial');
    expect(vg?.note).toBe('已有 1 名，尚缺 1 名');
  });

  it('level and size requirements come from the commission when given', () => {
    const summary = computeFit(
      makeParty(),
      [
        { characterId: 'char_leader', role: 'vanguard' },
        { characterId: 'char_member', role: 'scout' }
      ],
      [
        { characterId: 'char_leader', name: '隊長', role: 'vanguard', level: 10 },
        { characterId: 'char_member', name: '隊員', role: 'scout', level: 3 }
      ],
      { id: 'CM_TEST', minLevel: 5, recommendedMembers: 4 }
    );
    expect(summary.commissionId).toBe('CM_TEST');
    const level = summary.requirements.find((r) => r.id === 'level');
    expect(level?.coverage).toBe('partial');
    expect(level?.note).toBe('1/2 名達到等級 5');
    const size = summary.requirements.find((r) => r.id === 'size');
    expect(size?.coverage).toBe('partial');
    expect(size?.note).toContain('尚缺 2 名');
    // 無委託時不列等級／人數需求（不編造）。
    const noCommission = computeFit(makeParty(), [
      { characterId: 'char_leader', role: 'vanguard' },
      { characterId: 'char_member', role: 'scout' }
    ], MEMBERS);
    expect(noCommission.requirements.map((r) => r.id)).toEqual(['role:vanguard', 'role:scout']);
  });

  it('scope: leader sees the party aggregate, members see only their part', () => {
    const summary = computeFit(
      makeParty(),
      [
        { characterId: 'char_leader', role: 'vanguard' },
        { characterId: 'char_member', role: 'scout' }
      ],
      MEMBERS
    );
    const leaderView = scopeFitSummary(summary, 'char_leader', 'char_leader');
    expect(leaderView.scope).toBe('party');
    expect(leaderView.requirements).toHaveLength(2);
    expect(leaderView.members).toHaveLength(2);
    const memberView = scopeFitSummary(summary, 'char_member', 'char_leader');
    expect(memberView.scope).toBe('member');
    expect(memberView.requirements.map((r) => r.id)).toEqual(['role:scout']);
    expect(memberView.member.characterId).toBe('char_member');
    expect(memberView).not.toHaveProperty('members');
  });

  it('applicant fit: fills a gap, or notes the role is already covered', () => {
    const party = makeParty();
    // 隊伍目前只有隊長（前鋒）；斥候缺口 1 名。
    party.members = [
      { characterId: 'char_leader', name: '隊長', role: 'vanguard', isLeader: true }
    ] as never;
    const scoutFit = computeApplicantFit(party, {
      characterId: 'char_new', name: '新人', role: 'scout', level: 5
    });
    expect(scoutFit.wouldFill).toEqual(['role:scout']);
    expect(scoutFit.notes[0]).toContain('加入後由 0 名增至 1 名，滿足需求');
    const vgFit = computeApplicantFit(party, {
      characterId: 'char_new2', name: '新人二', role: 'vanguard', level: 5
    });
    expect(vgFit.wouldFill).toEqual([]);
    expect(vgFit.notes[0]).toContain('已滿足');
    const lowLevel = computeApplicantFit(
      party,
      { characterId: 'char_new3', name: '新人三', role: 'scout', level: 2 },
      { id: 'CM_TEST', minLevel: 5 }
    );
    expect(lowLevel.wouldFill).toEqual(['role:scout']);
    expect(lowLevel.notes).toContain('等級未達要求（Lv.2 < Lv.5）');
  });

  it('findCommissionForDestination: free-text destinations do not resolve', () => {
    expect(findCommissionForDestination('綠洲外圍')).toBeUndefined();
    expect(findCommissionForDestination('CM40001')).toBeDefined();
    expect(findCommissionForDestination('CM40001')?.recommendedMembers).toBe(2);
  });

  it('findCommissionForDestination & computeFit: resolves commissionId even when destination is free text', () => {
    const comm = findCommissionForDestination('free text', 'CM40002');
    expect(comm).toBeDefined();
    expect(comm?.id).toBe('CM40002');
    expect(comm?.recommendedMembers).toBe(3);

    const party = makeParty({ destination: 'free text', commissionId: 'CM40002' } as Partial<Party>);
    const summary = computeFit(
      party,
      [
        { characterId: 'char_leader', role: 'vanguard' },
        { characterId: 'char_member', role: 'scout' }
      ],
      MEMBERS,
      comm
    );
    expect(summary.commissionId).toBe('CM40002');
    const sizeReq = summary.requirements.find((r) => r.id === 'size');
    expect(sizeReq).toBeDefined();
    expect(sizeReq?.label).toBe('建議人數 3 名');
  });

  it('PT-311: solo commission (CM40401) requires no extra roles and covers recommended size with 1 member', () => {
    const comm = findCommissionForDestination('CM40401');
    expect(comm?.minMembers).toBe(1);
    expect(comm?.recommendedMembers).toBe(1);

    const soloParty = makeParty({
      destination: 'CM40401',
      commissionId: 'CM40401',
      members: [{ characterId: 'char_leader', name: '隊長', role: 'vanguard', isLeader: true }]
    });
    const summary = computeFit(
      soloParty,
      [{ characterId: 'char_leader', role: 'vanguard' }],
      [{ characterId: 'char_leader', name: '隊長', role: 'vanguard', level: 1 }],
      comm
    );
    expect(summary.requirements.filter((r) => r.id.startsWith('role:'))).toEqual([]);
    const sizeReq = summary.requirements.find((r) => r.id === 'size');
    expect(sizeReq?.coverage).toBe('covered');
    expect(sizeReq?.label).toBe('建議人數 1 名');
  });
});
