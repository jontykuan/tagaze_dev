import {
  Commission,
  RecruitingParty,
  CommissionSessionState,
  TokenPoolSummary,
  SEEDED_COMMISSIONS,
  SEEDED_NPCS,
  SEEDED_FRIENDS,
  MasterFriend
} from '../../../server/db/gameData';
import { findMasterNpc } from '../../../data/facilitiesAndNpcs';
import { findCombatNpcPrototype } from '../../../data/combatPrototypes';
import {
  UnifiedMissionEngine,
  UnifiedCommissionResult
} from '../../../domain/mission/unifiedMissionEngine';
import { Character } from '../../../domain/character/character';
import type { PartyPosition } from '../../../domain/mission/types';
import { VotingEvent, createVotingEvent, castVote, resolveVotingEvent } from '../../../domain/event/voting';
import { COMMISSION_WIPE_REST_MS } from '../../../domain/config/gameConfig';

export type PartyState = 'none' | 'lobby' | 'active' | 'settlement';
export type PartyRole = 'captain' | 'member' | null;

export interface InvitedFriendSlot {
  friendId: string;
  name: string;
  position: PartyPosition;
  level: number;
  role: string;
}

export class PartySlice {
  public partyState: PartyState = 'none';
  public partyRole: PartyRole = null;
  public currentPartyId: string | null = null;
  public currentCommissionId: string | null = null;
  public restUntil: number | null = null;
  public availableCommissions: Commission[] = [...SEEDED_COMMISSIONS];
  public completedCommissionIds: string[] = [];
  public recruitingParties: RecruitingParty[] = [];
  public commissionSession: CommissionSessionState | null = null;
  public commissionSessionSettlement: UnifiedCommissionResult | null = null;
  public activeVotingEvent: VotingEvent | null = null;
  public invitedFriends: InvitedFriendSlot[] = [];
  private _activeMissionResult?: UnifiedCommissionResult;

  private notifyFn: () => void;
  private logSystemEventFn: (msg: string, linkTab?: any) => void;
  private sendNpcChatFn: (channel: any, speaker: string, text: string) => void;
  private setActiveChannelFn: (channel: any) => void;

  constructor(
    notifyFn: () => void = () => {},
    logSystemEventFn: (msg: string, linkTab?: any) => void = () => {},
    sendNpcChatFn: (channel: any, speaker: string, text: string) => void = () => {},
    setActiveChannelFn: (channel: any) => void = () => {}
  ) {
    this.notifyFn = notifyFn;
    this.logSystemEventFn = logSystemEventFn;
    this.sendNpcChatFn = sendNpcChatFn;
    this.setActiveChannelFn = setActiveChannelFn;
  }

  public setPartyState(state: PartyState, role: PartyRole = null, partyId: string | null = null) {
    this.partyState = state;
    this.partyRole = role;
    this.currentPartyId = partyId;
    this.notifyFn();
  }

  public createParty(commissionId: string, ..._rest: any[]) {
    const comm = this.availableCommissions.find(c => c.id === commissionId);
    if (!comm) {
      this.logSystemEventFn('[錯誤] COMMISSION_NOT_SELECTED: 找不到指定的委託任務。', 'party');
      return;
    }
    this.currentCommissionId = comm.id;
    this.setPartyState('lobby', 'captain', `party_${Date.now()}`);
    this.setActiveChannelFn('party');
    this.logSystemEventFn(`[委託] [${comm?.title || '委託任務'}] 已承接，請進行隊伍設定。`, 'party');

    const requiredNpcIds = comm?.storyInjection?.requiredNpcIds || [];
    for (const npcId of requiredNpcIds) {
      const npcDef = SEEDED_NPCS.find(n => n.id === npcId);
      if (npcDef) {
        this.sendNpcChatFn('party', npcDef.name, `陣容已經安排好嚕！請妥善配置各成員的負責崗位與行動喔！`);
      }
    }

    this.notifyFn();
  }

  public isResting(): boolean {
    return !!this.restUntil && Date.now() < this.restUntil;
  }

  public getRemainingRestMinutes(): number {
    if (!this.restUntil || Date.now() >= this.restUntil) return 0;
    return Math.ceil((this.restUntil - Date.now()) / (60 * 1000));
  }

  public clearRestCooldown() {
    this.restUntil = null;
    this.notifyFn();
  }

  public leaveParty() {
    this.currentCommissionId = null;
    this.setPartyState('none', null, null);
    this.commissionSession = null;
    this.commissionSessionSettlement = null;
    this.notifyFn();
  }

  private resolveStartCommissionParams(
    arg1: any,
    arg2?: any,
    arg3?: any,
    arg4?: any,
    arg5?: any
  ) {
    const defaultActions: Record<number, string[]> = { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] };
    const isCommObj = arg1 && typeof arg1 === 'object' && ('title' in arg1 || 'rewardSilver' in arg1);
    if (isCommObj) {
      return {
        questId: (arg1.id || this.currentCommissionId) as string | null,
        character: arg2 as Character,
        learnedSkills: (arg3 || []) as string[],
        playerConfiguredActions: arg4 || defaultActions,
        playerPosition: (arg5 || 'vanguard') as PartyPosition
      };
    }
    return {
      questId: (typeof arg3 === 'string' && arg3.trim()) ? arg3 : this.currentCommissionId,
      character: arg1 as Character,
      learnedSkills: (arg2 || []) as string[],
      playerConfiguredActions: arg4 || defaultActions,
      playerPosition: (arg5 || 'vanguard') as PartyPosition
    };
  }

  public startCommission(
    arg1: any,
    arg2?: any,
    arg3?: any,
    arg4?: any,
    arg5?: any
  ) {
    const {
      questId,
      character,
      learnedSkills,
      playerConfiguredActions,
      playerPosition
    } = this.resolveStartCommissionParams(arg1, arg2, arg3, arg4, arg5);

    if (this.isResting()) {
      const mins = this.getRemainingRestMinutes();
      this.logSystemEventFn(`[委託] 隊伍全滅/委託挫敗休養中，尚需等待 ${mins} 分鐘才能再次出發。`, 'party');
      return { ok: false, error: 'PARTY_RESTING' };
    }
    const comm = questId ? this.availableCommissions.find(c => c.id === questId) : undefined;
    if (!comm) {
      this.logSystemEventFn('[錯誤] COMMISSION_NOT_SELECTED: 尚未選擇有效的委託任務。', 'party');
      return { ok: false, error: 'COMMISSION_NOT_SELECTED' };
    }
    this.setPartyState('active', this.partyRole, this.currentPartyId);

    const missionResult = UnifiedMissionEngine.executeCommission(
      comm,
      character,
      learnedSkills,
      playerConfiguredActions,
      playerPosition
    );
    this._activeMissionResult = missionResult;

    const firstTickState = missionResult.tickStates[0];
    const totalTicks = missionResult.totalTicks;

    // Dynamically build members list from injected NPCs and invited companions
    const partyMembers: Array<{ name: string; hpPercent: number; mpPercent: number; role: string }> = [
      { name: character.name, hpPercent: 100, mpPercent: 100, role: 'captain' }
    ];

    const requiredNpcIds = comm?.storyInjection?.requiredNpcIds || [];
    for (const npcId of requiredNpcIds) {
      const proto = findCombatNpcPrototype(npcId);
      const masterNpc = findMasterNpc(npcId);
      const npcName = proto?.name || masterNpc?.name;
      if (npcName) {
        partyMembers.push({ name: npcName, hpPercent: 100, mpPercent: 100, role: 'member' });
        this.sendNpcChatFn('party', npcName, '出發吧，可不能慢吞吞的喔──');
      }
    }

    for (const invited of this.invitedFriends) {
      partyMembers.push({ name: invited.name, hpPercent: 100, mpPercent: 100, role: invited.role || 'member' });
    }

    this.commissionSession = {
      questId: comm.id,
      questTitle: comm.title || '委託任務進行中',
      currentTick: 1,
      totalTicks,
      tokenPool: {
        environmentTokens: firstTickState?.activeEnvironments.length || 0,
        entityTokens: (firstTickState?.activeMonsters.length || 0) + (firstTickState?.activeResources.length || 0),
        settlementMarks: {}
      },
      tickLogs: [
        `[委託] 隊伍出發。`,
        `[時間帶：1/${totalTicks} - 移動]`
      ],
      members: partyMembers
    };

    this.logSystemEventFn(`[委託] 第 1/${totalTicks} 時間帶 - 移動。`, 'party');
    this.notifyFn();
    return { ok: true, questId: comm.id };
  }

  public accelerateCommissionWithCrystal(
    type: 'shard' | 'crystal' | 'concentrated' = 'shard',
    onCompleteAct?: (actId: string) => void
  ) {
    if (!this.commissionSession || !this._activeMissionResult) return;

    const crystalConfigs: Record<string, { name: string; hours: number; ticks: number }> = {
      shard: { name: '時間水晶碎片', hours: 1, ticks: 4 },
      crystal: { name: '時間水晶', hours: 3, ticks: 12 },
      concentrated: { name: '濃縮時間水晶', hours: 5, ticks: 20 }
    };

    const config = crystalConfigs[type] || crystalConfigs.shard;
    const previousTick = this.commissionSession.currentTick;
    const totalTicks = this.commissionSession.totalTicks;
    const newTick = Math.min(totalTicks, previousTick + config.ticks);

    this.commissionSession.currentTick = newTick;

    const targetTickState = this._activeMissionResult.tickStates[newTick - 1] || this._activeMissionResult.tickStates[totalTicks - 1];

    const phaseLabels: Record<number, string> = {
      1: '移動',
      2: '任務',
      3: '移動'
    };
    const phaseLabel = phaseLabels[newTick] || '進行中';

    this.commissionSession.tickLogs.push(
      `[系統] [${config.name}] 化做碎片，時間流逝 ${config.hours} 小時，進度推進至第 ${newTick}/${totalTicks} 時間帶。`,
      `[時間帶：${newTick}/${totalTicks} - ${phaseLabel}]`
    );

    if (targetTickState) {
      this.commissionSession.tokenPool.environmentTokens = targetTickState.activeEnvironments.length;
      this.commissionSession.tokenPool.entityTokens = targetTickState.activeMonsters.length + targetTickState.activeResources.length;
      this.commissionSession.tokenPool.settlementMarks = { ...targetTickState.settlementMarks };
    }

    this.logSystemEventFn(`[系統] [${config.name}] 化做碎片，時間流逝 ${config.hours} 小時，進度推進至第 ${newTick}/${totalTicks} 時間帶。`, 'party');

    if (newTick >= totalTicks) {
      this.partyState = 'settlement';
      this.commissionSessionSettlement = this._activeMissionResult;
      this.logSystemEventFn(`[委託] [${this.commissionSession.questTitle}] 完成。`, 'party');
    }

    this.notifyFn();
  }

  public confirmSettlement(
    onDepositRewards: (silver: number, exp: number, items: Array<{ id: string; name: string; quantity: number }>, reputation: number) => void,
    onCompleteAct?: (actId: string) => void
  ) {
    const settlement = this.commissionSessionSettlement || this._activeMissionResult;
    const rewardSilver = settlement?.rewardSilver || 0;
    const rewardExp = settlement?.rewardExp || 0;
    const rewardReputation = settlement?.rewardReputation || 0;
    const gatheredItems = settlement?.gatheredItems || [];

    const questId = this.commissionSession?.questId;
    if (questId) {
      if (!this.completedCommissionIds.includes(questId)) {
        this.completedCommissionIds.push(questId);
      }
      this.availableCommissions = this.availableCommissions.filter(c => c.id !== questId);
    }

    onDepositRewards(rewardSilver, rewardExp, gatheredItems, rewardReputation);

    const isSuccess = settlement?.success !== false;
    if (!isSuccess) {
      this.restUntil = Date.now() + COMMISSION_WIPE_REST_MS;
      this.logSystemEventFn(`[委託] 隊伍挫敗撤退，進入休養狀態（預計需要 ${this.getRemainingRestMinutes()} 分鐘）。`, 'party');
    }

    this.logSystemEventFn(`[委託] 獎勵結算：獲得 銀幣 ${rewardSilver}、經驗 ${rewardExp} EXP、聲望 ${rewardReputation}，戰利品已存入物品欄。`, 'party');

    this.partyState = 'none';
    this.partyRole = null;
    this.currentPartyId = null;
    this.currentCommissionId = null;
    this.invitedFriends = [];
    this.commissionSession = null;
    this.commissionSessionSettlement = null;
    this._activeMissionResult = undefined;
    this.notifyFn();
  }

  public inviteFriend(friend: MasterFriend, position: PartyPosition = 'guerrilla') {
    const freshFriend = SEEDED_FRIENDS.find(f => f.id === friend.id) || friend;
    const existingIndex = this.invitedFriends.findIndex(f => f.friendId === freshFriend.id);
    if (existingIndex >= 0) {
      this.invitedFriends[existingIndex].position = position;
    } else {
      this.invitedFriends.push({
        friendId: freshFriend.id,
        name: freshFriend.name,
        position,
        level: freshFriend.level,
        role: freshFriend.role
      });
    }
    this.logSystemEventFn(`[委託] 邀請 [${freshFriend.name}] 加入隊伍 (崗位: ${position})。`, 'party');
    this.sendNpcChatFn('party', freshFriend.name, freshFriend.greeting);
    this.notifyFn();
  }

  public removeFriend(friendId: string) {
    this.invitedFriends = this.invitedFriends.filter(f => f.friendId !== friendId);
    this.notifyFn();
  }

  public triggerIncidentVoting(title: string, description: string) {
    this.activeVotingEvent = createVotingEvent(`vote_${Date.now()}`, title, description);
    this.logSystemEventFn(`[委託] 遭遇 [${title}]！等待隊伍投票結果。`, 'party');
    this.notifyFn();
  }

  public castIncidentVote(characterId: string, optionId: string, isLeader: boolean = true) {
    if (!this.activeVotingEvent) return;
    this.activeVotingEvent = castVote(this.activeVotingEvent, characterId, optionId, isLeader);
    this.notifyFn();
  }

  public resolveIncidentVoting(): { winningOptionText: string; selectedOptionId: string } | null {
    if (!this.activeVotingEvent) return null;
    const result = resolveVotingEvent(this.activeVotingEvent);
    this.logSystemEventFn(`[委託] 投票結果：[${result.winningOptionText}]`, 'party');
    this.activeVotingEvent = null;
    this.notifyFn();
    return result;
  }

  public reset() {
    this.partyState = 'none';
    this.partyRole = null;
    this.currentPartyId = null;
    this.currentCommissionId = null;
    this.restUntil = null;
    this.availableCommissions = [...SEEDED_COMMISSIONS];
    this.completedCommissionIds = [];
    this.commissionSession = null;
    this.commissionSessionSettlement = null;
    this.activeVotingEvent = null;
    this.invitedFriends = [];
    this._activeMissionResult = undefined;
  }
}
