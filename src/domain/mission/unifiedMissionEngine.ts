
const NPC_COMBAT_PROFILES: Record<string, { position: PartyPosition; skills: string[]; actions: Record<number, string[]> }> = {
  hiruru: {
    position: 'support',
    skills: ['SK30104', 'SK30105'],
    actions: { 1: ['支援', '搜索'], 2: ['支援', '作業'], 3: ['支援', '搜索'] }
  },
  caregiver: {
    position: 'support',
    skills: ['SK30104', 'SK30106'],
    actions: { 1: ['支援', '搜索'], 2: ['支援', '作業'], 3: ['支援', '搜索'] }
  },
  quinby: {
    position: 'scout',
    skills: ['SK40204', 'SK40105'],
    actions: { 1: ['搜索', '戰鬥'], 2: ['搜索', '作業'], 3: ['搜索', '戰鬥'] }
  },
  veteran_scout: {
    position: 'scout',
    skills: ['SK40106', 'SK70203'],
    actions: { 1: ['搜索', '戰鬥'], 2: ['搜索', '作業'], 3: ['搜索', '戰鬥'] }
  },
  germien: {
    position: 'vanguard',
    skills: ['SK20107', 'SK20103'],
    actions: { 1: ['戰鬥', '支援'], 2: ['戰鬥', '作業'], 3: ['戰鬥', '支援'] }
  },
  guard_scout: {
    position: 'vanguard',
    skills: ['SK20103', 'SK10201'],
    actions: { 1: ['戰鬥', '搜索'], 2: ['戰鬥', '作業'], 3: ['戰鬥', '搜索'] }
  },
  sanai: {
    position: 'support',
    skills: ['SK70105'],
    actions: { 1: ['支援', '搜索'], 2: ['支援', '作業'], 3: ['支援', '搜索'] }
  },
  zomi: {
    position: 'guerrilla',
    skills: ['SK10204', 'SK10303'],
    actions: { 1: ['戰鬥', '搜索'], 2: ['戰鬥', '作業'], 3: ['戰鬥', '搜索'] }
  },
  foreman: {
    position: 'work',
    skills: ['SK50104', 'SK50107'],
    actions: { 1: ['作業', '戰鬥'], 2: ['作業', '搜索'], 3: ['作業', '戰鬥'] }
  },
  foca: {
    position: 'work',
    skills: ['SK50103', 'SK70301'],
    actions: { 1: ['作業', '戰鬥'], 2: ['作業', '支援'], 3: ['作業', '戰鬥'] }
  },
  attendant: {
    position: 'support',
    skills: ['SK70109', 'SK70108'],
    actions: { 1: ['支援', '戰鬥'], 2: ['支援', '作業'], 3: ['支援', '戰鬥'] }
  }
};

function getMemberExecutableSkills(member: MissionMemberRuntime, playerLearnedSkills: string[]): MasterSkill[] {
  const ids = member.isNpc && member.equippedSkills && member.equippedSkills.length > 0
    ? member.equippedSkills
    : playerLearnedSkills;
  return SEEDED_SKILLS.filter(s => ids.includes(s.id) || ((s as any).legacyId && ids.includes((s as any).legacyId)));
}

import type { Character, Attributes } from '../character/types';
import { calculateDerivedStats } from '../character/character';
import {
  MonsterTokenEntity,
  ResourceTokenEntity,
  EnvironmentTokenEntity,
  createHareToken,
  createRagingHareToken,
  createThiefRatToken,
  createGrubToken,
  DawnstarTearsResource,
  WoodResource,
  StoneResource,
  MuddySwampEnvironment,
  resolveMonsterToken,
  resolveResourceToken,
  resolveEnvironmentToken,
  executeEnvironmentToken
} from '../world/tokens';
import { MasterCommission, SEEDED_NPCS, SEEDED_SKILLS, MasterSkill, findCombatNpcPrototype } from '../../data';
import { PartyValidationEngine } from '../party/partyValidationEngine';
import { PartyPosition } from '../mission/types';
import { SmoothMitigation } from '../combat/smoothMitigation';
import { ActionGaugeEngine } from '../skill/actionGauge';
import { SkillPipeline } from '../skill/skillPipeline';
import { ThresholdEvaluator, FormulaEvaluationContext } from '../skill/thresholdEvaluator';
import type { MissionLogEvent } from './missionLogEvent';
import { GenericLogFormatter } from './logFormatter';
import { processAttachmentExpiryTick, type ActiveAttachmentInstance } from './attachmentLifecycleEngine';
import { resolveAttachmentDotHot } from './attachmentDotHotResolver';
import { evaluateStackExplosions } from './attachmentStackExplosionEvaluator';
import { filterSkillsByMicroStepAndPosition } from './microStepActionFilter';
import { resolveExecutableOrFallbackSkill } from './microStepFallbackResolver';
import { executeSkillDamage } from './skillDamageExecutor';
import { executeSkillHeal, executeSkillShield, executeSkillCleanse } from './skillSupportExecutor';
import { executeSkillApplyAttachment, executeSkillDisposeToken } from './skillAttachmentAndDisposalExecutor';
import { processHostileRemoval } from './tokenPoolTypes';
import type { TacticalAction } from './tacticsValidator';

export type CanonicalAction = 'search' | 'combat' | 'work' | 'support';

export interface BlankTokenEntity {
  id: string;
  name: string;
  revealedKind: 'monster' | 'resource' | 'environment';
  payloadKey: string;
}

export interface MissionMemberRuntime {
  equippedSkills?: any[];
  characterId: string;
  name: string;
  level: number;
  isNpc: boolean;
  role: string;
  position: PartyPosition;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  actionSpeed: number;
  currentAction: CanonicalAction;
  phaseActionCandidates: Record<number, string[]>;
  executedActionsInPhase: Record<number, string[]>;
  contributionMarks: {
    might: number;
    mercy: number;
    vigilance: number;
    diligence: number;
    harvest: number;
    endurance: number;
    greed: number;
    temperance: number;
  };
  attributes: Attributes;
  defense: number;
  currentActionGauge: number;
  maxActionGauge: number;
  fatigueStacks?: number;
  activeAttachments: ActiveAttachmentInstance[];
  derivedStats?: any;
  skillThresholdMode?: 'simple' | 'advanced';
  skillThresholds?: Record<string, any>;
  formulaSlots?: Array<any[] | null>;
}

export interface MissionTickState {
  tickNumber: number;
  phaseIndex: number;
  phaseName: string;
  logs: string[];
  logEvents?: MissionLogEvent[];
  activeMonsters: MonsterTokenEntity[];
  activeResources: ResourceTokenEntity[];
  activeEnvironments: EnvironmentTokenEntity[];
  activeBlankTokens?: BlankTokenEntity[];
  settlementMarks: Record<string, number>;
  playerHpPercent: number;
  memberHpPercentages: Record<string, number>;
}

export interface UnifiedExpeditionResult {
  success: boolean;
  totalTicks: number;
  tickStates: MissionTickState[];
  finalLogs: string[];
  logEvents: MissionLogEvent[];
  rewardSilver: number;
  rewardReputation: number;
  rewardExp: number;
  gatheredItems: Array<{ id: string; name: string; quantity: number; sellPrice: number }>;
  contributionRanking: Array<{ name: string; totalMarks: number; role: string }>;
  settlementDialogue?: { speaker: string; text: string };
  settlementMarks?: Record<string, number>;
  restUntil?: string;
}

/**
 * Universal Action Priority Sorter:
 * Priority Order: Action Value (Speed) > Level > Stable Tie-breaker
 */
export function sortEntitiesByActionPriority<T extends { actionSpeed?: number; level?: number; characterId?: string; id?: any }>(
  entities: T[]
): T[] {
  return [...entities].sort((a, b) => {
    const speedA = a.actionSpeed ?? 10;
    const speedB = b.actionSpeed ?? 10;
    if (speedB !== speedA) {
      return speedB - speedA;
    }
    const levelA = a.level ?? 1;
    const levelB = b.level ?? 1;
    if (levelB !== levelA) {
      return levelB - levelA;
    }
    const keyA = String(a.characterId || a.id || '');
    const keyB = String(b.characterId || b.id || '');
    return keyA.localeCompare(keyB);
  });
}

export class UnifiedMissionEngine {
  public static sampleMemberAction(
    member: MissionMemberRuntime,
    phaseIndex: 1 | 2 | 3
  ): CanonicalAction {
    const rawCandidates = member.phaseActionCandidates[phaseIndex] || ['搜索'];
    const allowed = PartyValidationEngine.getAllowedActions(phaseIndex, member.position);
    
    let validCandidates = rawCandidates.filter(c => allowed.includes(c));
    if (validCandidates.length === 0) {
      validCandidates = allowed.length > 0 ? [allowed[0]] : ['搜索'];
    }

    const executed = member.executedActionsInPhase[phaseIndex] || [];
    let available = validCandidates.filter(a => !executed.includes(a));

    if (available.length === 0) {
      member.executedActionsInPhase[phaseIndex] = [];
      available = validCandidates;
    }

    const picked = available[Math.floor(Math.random() * available.length)] || validCandidates[0];
    member.executedActionsInPhase[phaseIndex].push(picked);

    const actionMap: Record<string, CanonicalAction> = {
      '搜索': 'search',
      '戰鬥': 'combat',
      '作業': 'work',
      '支援': 'support'
    };

    return actionMap[picked] || 'search';
  }

  public static executeCommission(
    commission: MasterCommission,
    playerChar: Character,
    learnedSkills: string[] = [],
    playerConfiguredActions: Record<number, string[]> = { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] },
    playerPosition: PartyPosition = 'vanguard',
    extraPartyMembers?: MissionMemberRuntime[]
  ): UnifiedExpeditionResult {
    const playerDerived = calculateDerivedStats(playerChar);

    const playerAttributes: Attributes = playerChar.attributes || { STR: 10, AGI: 10, VIT: 10, INT: 10, DEX: 10, LUK: 10, SPR: 10 };
    const playerLevel = playerChar.level || 1;
    const playerMaxGauge = ActionGaugeEngine.calculateMaxGauge(playerAttributes.AGI, playerAttributes.VIT, playerLevel);

    const playerMember: MissionMemberRuntime = {
      characterId: playerChar.id || 'player',
      name: playerChar.name || '冒險者',
      level: playerLevel,
      isNpc: false,
      role: '冒險者隊長',
      position: playerPosition,
      hp: playerDerived.maxHp,
      maxHp: playerDerived.maxHp,
      mp: playerDerived.maxMp,
      maxMp: playerDerived.maxMp,
      actionSpeed: playerDerived.actionGauge,
      currentAction: 'search',
      phaseActionCandidates: playerConfiguredActions,
      executedActionsInPhase: { 1: [], 2: [], 3: [] },
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 },
      attributes: playerAttributes,
      defense: playerDerived.physicalDef || 10,
      currentActionGauge: 0,
      maxActionGauge: playerMaxGauge,
      fatigueStacks: 0,
      activeAttachments: [],
      derivedStats: playerDerived,
      skillThresholdMode: (playerChar as any).skillThresholdMode || 'simple',
      skillThresholds: (playerChar as any).skillThresholds || {},
      formulaSlots: (playerChar as any).formulaSlots || [null, null, null]
    };

    const members: MissionMemberRuntime[] = [playerMember];

    if (extraPartyMembers && extraPartyMembers.length > 0) {
      members.push(...extraPartyMembers);
    } else {
      const requiredNpcIds = commission.storyInjection?.requiredNpcIds || (commission.id === 'CM40001' ? ['NP50010'] : []);
      for (const npcId of requiredNpcIds) {
        const proto = findCombatNpcPrototype(npcId);
        if (proto) {
          const npcAttrs = { ...proto.attributes };
          const actions = (NPC_COMBAT_PROFILES as any)[proto.name === '希魯魯' ? 'hiruru' : proto.name] ||
            (NPC_COMBAT_PROFILES as any)[npcId] || {
              position: proto.position,
              skills: proto.equippedSkills,
              actions: { 1: ['支援', '搜索'], 2: ['支援', '作業'], 3: ['支援', '搜索'] }
            };
          members.push({
            characterId: proto.id,
            name: proto.name,
            level: proto.level,
            isNpc: true,
            role: proto.role,
            position: proto.position || 'support',
            hp: proto.hp,
            maxHp: proto.maxHp,
            mp: proto.mp,
            maxMp: proto.maxMp,
            actionSpeed: 11,
            currentAction: proto.position === 'support' ? 'support' : 'combat',
            phaseActionCandidates: actions.actions || { 1: ['支援', '搜索'], 2: ['支援', '作業'], 3: ['支援', '搜索'] },
            executedActionsInPhase: { 1: [], 2: [], 3: [] },
            contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 },
            attributes: npcAttrs,
            defense: 12,
            currentActionGauge: 0,
            maxActionGauge: ActionGaugeEngine.calculateMaxGauge(npcAttrs.AGI, npcAttrs.VIT, proto.level),
            fatigueStacks: 0,
            activeAttachments: [],
            skillThresholdMode: 'simple',
            skillThresholds: {},
            formulaSlots: [null, null, null],
            equippedSkills: [...proto.equippedSkills]
          });
        }
      }
    }

    const phases = commission.phases && commission.phases.length > 0 ? commission.phases : [
      { phaseIndex: 1 as const, phaseName: '去程移動' as const, ticksCount: 1, spawnMatrix: {} },
      { phaseIndex: 2 as const, phaseName: '任務目標' as const, ticksCount: 1, spawnMatrix: {} },
      { phaseIndex: 3 as const, phaseName: '返程移動' as const, ticksCount: 1, spawnMatrix: {} }
    ];

    const tickStates: MissionTickState[] = [];
    const allLogs: string[] = [];
    const allLogEvents: MissionLogEvent[] = [];
    const allGatheredItems: Array<{ id: string; name: string; quantity: number; sellPrice: number }> = [];
    const totalSettlementMarks: Record<string, number> = { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 };

    let currentMonsters: Array<MonsterTokenEntity & { impactedBySkill?: boolean }> = [];
    let currentResources: ResourceTokenEntity[] = [];
    let currentEnvironments: EnvironmentTokenEntity[] = [];
    let currentBlankTokens: BlankTokenEntity[] = [];

    let globalTickNumber = 0;
    const hasMagicBullet = learnedSkills.includes('SK10401');
    const difficultyLevel = commission.difficultyLevel || 1;

    for (const phase of phases) {
      for (let tickInPhase = 1; tickInPhase <= phase.ticksCount; tickInPhase++) {
        globalTickNumber++;
        const tickLogs: string[] = [];
        const tickLogEvents: MissionLogEvent[] = [];
        const pushEvent = (eventData: Omit<MissionLogEvent, 'id' | 'tick' | 'phaseIndex' | 'phaseName'>) => {
          const evt: MissionLogEvent = {
            id: `evt_${globalTickNumber}_${tickLogEvents.length + 1}`,
            tick: globalTickNumber,
            phaseIndex: phase.phaseIndex,
            phaseName: phase.phaseName,
            ...eventData
          };
          tickLogEvents.push(evt);
          allLogEvents.push(evt);
          tickLogs.push(GenericLogFormatter.format(evt));
        };
        tickLogs.push(`=== 第 ${globalTickNumber} 時間帶：【${phase.phaseName}】 ===`);

        if (tickInPhase === 1) {
          currentMonsters = currentMonsters.filter(m => m.currentHp > 0);
          currentResources = [];
          currentBlankTokens = [];

          if (phase.spawnMatrix.revealedMonsters) {
            for (let idx = 0; idx < phase.spawnMatrix.revealedMonsters.length; idx++) {
              const monKey = phase.spawnMatrix.revealedMonsters[idx];
              const mon = resolveMonsterToken(monKey, `${globalTickNumber}_${idx + 1}`) || createHareToken(`${globalTickNumber}_${idx + 1}`);
              currentMonsters.push({ ...mon, impactedBySkill: false });
            }
          }
          if (phase.spawnMatrix.blankTokens) {
            for (const b of phase.spawnMatrix.blankTokens) {
              const count = (b as any).count ?? 1;
              for (let i = 0; i < count; i++) {
                currentBlankTokens.push({
                  id: `blank_${globalTickNumber}_${currentBlankTokens.length + 1}`,
                  name: '神秘空白標記',
                  revealedKind: b.revealedKind || 'resource',
                  payloadKey: (b as any).payloadKey || (b.revealedKind === 'monster' ? 'token_hare' : b.revealedKind === 'environment' ? 'env_muddy_swamp' : 'res_wood')
                });
              }
            }
          }
          if (phase.spawnMatrix.revealedResources) {
            for (const resKey of phase.spawnMatrix.revealedResources) {
              const res = resolveResourceToken(resKey) || WoodResource;
              currentResources.push({ ...res });
            }
          }
          const envList = phase.spawnMatrix.environmentHazards || (phase.spawnMatrix as any).revealedEnvironments;
          if (envList) {
            for (const envKey of envList) {
              const env = resolveEnvironmentToken(envKey) || MuddySwampEnvironment;
              currentEnvironments.push({ ...env });
            }
          }
        }

        if (currentMonsters.length > 0) {
          tickLogs.push(`[遭遇] 目擊敵對出現：${currentMonsters.map(m => `【${m.name}】${m.isPreemptive ? '(先攻狀態)' : ''}`).join('、')}！`);
        }
        if (currentResources.length > 0) {
          tickLogs.push(`[發現] 探明周遭資源點：${currentResources.map(r => `【${r.name}】`).join('、')}。`);
        }
        if (currentBlankTokens.length > 0) {
          tickLogs.push(`[迷霧] 周遭存在 ${currentBlankTokens.length} 處未探明白板情報標記。`);
        }

        for (const m of members) {
          if (m.fatigueStacks && m.fatigueStacks > 0) {
            m.fatigueStacks = Math.max(0, (m.fatigueStacks || 0) - 1);
          }
          m.currentActionGauge = 0;
          m.currentAction = this.sampleMemberAction(m, phase.phaseIndex as any);
        }

        for (const mon of currentMonsters) {
          mon.impactedBySkill = false;
        }

        const supportMembers = sortEntitiesByActionPriority(members.filter(mem => mem.currentAction === 'support'));
        for (const m of supportMembers) {
          const mSkills = SEEDED_SKILLS.filter(s => learnedSkills.includes(s.id));
          const filtered = filterSkillsByMicroStepAndPosition(mSkills, 'support', m.position as any);
          const remAg = Math.max(0, m.maxActionGauge - m.currentActionGauge);
          const resolution = resolveExecutableOrFallbackSkill(filtered, remAg, m.mp, 'support', {
            thresholdContext: {
              hpPct: Math.round((m.hp / m.maxHp) * 100),
              mpPct: Math.round((m.mp / m.maxMp) * 100),
              enemyCount: currentMonsters.filter(mon => mon.currentHp > 0).length
            }
          });
          if (!resolution) continue;
          const skillDef = resolution.skillDef;
          m.currentActionGauge += resolution.agCost;
          m.mp = Math.max(0, m.mp - resolution.mpCost);

          let mercyGain = 0;
          if (skillDef?.effects) {
            for (const eff of skillDef.effects) {
              if (eff.type === 'heal') {
                const hurtMembers = members.filter(mem => mem.hp < mem.maxHp);
                if (hurtMembers.length > 0) {
                  const target = hurtMembers[0];
                  const calcHeal = executeSkillHeal(eff, m.attributes);
                  const healAmount = Math.min(calcHeal, target.maxHp - target.hp);
                  target.hp += healAmount;
                  mercyGain += 1;
                  pushEvent({
                    type: 'SUPPORT_HEAL',
                    actorId: m.characterId,
                    actorName: m.name,
                    targetId: target.characterId,
                    targetName: target.name,
                    actionId: skillDef.id,
                    healAmount,
                    remainingHp: target.hp,
                    maxHp: target.maxHp,
                    marksGained: { mercy: 1 }
                  });
                }
              } else if ((eff.type as any) === 'cleanse') {
                if (currentEnvironments.length > 0) {
                  currentEnvironments.shift();
                  mercyGain += 1;
                  pushEvent({
                    type: 'SUPPORT_DISPEL',
                    actorId: m.characterId,
                    actorName: m.name,
                    actionId: skillDef.id,
                    detail: `發動【${skillDef.name}】驅散了 1 處惡劣環境標記！`,
                    marksGained: { mercy: 1 }
                  });
                }
              }
            }
          }
          if (!skillDef?.effects || mercyGain === 0) {
            if (currentEnvironments.length > 0) {
              currentEnvironments.shift();
              mercyGain += 1;
              pushEvent({
                type: 'SUPPORT_DISPEL',
                actorId: m.characterId,
                actorName: m.name,
                actionId: resolution.id,
                detail: '驅散了 1 處惡劣環境標記！',
                marksGained: { mercy: 1 }
              });
            } else {
              const hurtMembers = members.filter(mem => mem.hp < mem.maxHp);
              if (hurtMembers.length > 0) {
                const target = hurtMembers[0];
                const healAmount = Math.min(60, target.maxHp - target.hp);
                target.hp += healAmount;
                mercyGain += 1;
                pushEvent({
                  type: 'SUPPORT_HEAL',
                  actorId: m.characterId,
                  actorName: m.name,
                  targetId: target.characterId,
                  targetName: target.name,
                  actionId: resolution.id,
                  healAmount,
                  remainingHp: target.hp,
                  maxHp: target.maxHp,
                  marksGained: { mercy: 1 }
                });
              }
            }
          }
          if (mercyGain > 0) {
            m.contributionMarks.mercy += mercyGain;
            totalSettlementMarks.mercy += mercyGain;
          }
        }

        const searchMembers = sortEntitiesByActionPriority(members.filter(mem => mem.currentAction === 'search'));
        for (const m of searchMembers) {
          const mSkills = SEEDED_SKILLS.filter(s => learnedSkills.includes(s.id));
          const filtered = filterSkillsByMicroStepAndPosition(mSkills, 'scout', m.position as any);
          const remAg = Math.max(0, m.maxActionGauge - m.currentActionGauge);
          const resolution = resolveExecutableOrFallbackSkill(filtered, remAg, m.mp, 'scout', {
            thresholdContext: {
              hpPct: Math.round((m.hp / m.maxHp) * 100),
              mpPct: Math.round((m.mp / m.maxMp) * 100),
              enemyCount: currentMonsters.filter(mon => mon.currentHp > 0).length,
              blankTokenCount: currentBlankTokens.length
            }
          });
          if (!resolution) continue;
          const skillDef = resolution.skillDef;
          m.currentActionGauge += resolution.agCost;
          m.mp = Math.max(0, m.mp - resolution.mpCost);

          const revealEff = skillDef?.effects?.find(e => e.type === 'reveal_blank');
          const baseCap = Math.max(1, Math.floor(m.actionSpeed / difficultyLevel));
          const revealCapacity = revealEff ? baseCap + (revealEff.baseCount || 1) : baseCap;
          let revealedCount = 0;
          while (currentBlankTokens.length > 0 && revealedCount < revealCapacity) {
            const blank = currentBlankTokens.shift()!;
            revealedCount++;
            if (blank.revealedKind === 'monster') {
              const mon = resolveMonsterToken(blank.payloadKey, `${globalTickNumber}_rev_${revealedCount}`) || createHareToken(`${globalTickNumber}_rev`);
              currentMonsters.push({ ...mon, impactedBySkill: false });
              pushEvent({
                type: 'SEARCH_REVEAL',
                actorId: m.characterId,
                actorName: m.name,
                actionId: skillDef?.id || resolution.id,
                targetName: mon.name,
                revealedTokenKind: 'monster'
              });
            } else if (blank.revealedKind === 'environment') {
              const env = resolveEnvironmentToken(blank.payloadKey) || MuddySwampEnvironment;
              currentEnvironments.push({ ...env });
              pushEvent({
                type: 'SEARCH_REVEAL',
                actorId: m.characterId,
                actorName: m.name,
                actionId: skillDef?.id || resolution.id,
                targetName: env.name,
                revealedTokenKind: 'environment'
              });
            } else {
              const res = resolveResourceToken(blank.payloadKey) || WoodResource;
              currentResources.push({ ...res });
              pushEvent({
                type: 'SEARCH_REVEAL',
                actorId: m.characterId,
                actorName: m.name,
                actionId: skillDef?.id || resolution.id,
                targetName: res.name,
                revealedTokenKind: 'resource'
              });
            }
          }
          const stripEff = skillDef?.effects?.find(e => e.type === 'strip_preemptive');
          const maxStrip = stripEff?.maxCount || 2;
          let strippedCount = 0;
          for (const mon of currentMonsters) {
            if (mon.isPreemptive && strippedCount < maxStrip) {
              mon.isPreemptive = false;
              strippedCount++;
            }
          }
          if (strippedCount > 0) {
            m.contributionMarks.vigilance += strippedCount;
            totalSettlementMarks.vigilance += strippedCount;
            pushEvent({
              type: 'SEARCH_STRIP_INITIATIVE',
              actorId: m.characterId,
              actorName: m.name,
              actionId: skillDef?.id || resolution.id,
              damage: strippedCount,
              marksGained: { vigilance: strippedCount }
            });
          } else {
            m.contributionMarks.vigilance += 1;
            totalSettlementMarks.vigilance += 1;
            pushEvent({
              type: 'SEARCH_STRIP_INITIATIVE',
              actorId: m.characterId,
              actorName: m.name,
              actionId: skillDef?.id || resolution.id,
              damage: 0,
              detail: '警戒前路探明地貌動向，產出 1 枚【警醒】標記。',
              marksGained: { vigilance: 1 }
            });
          }
        }

        const livingVanguards = members.filter(m => m.position === 'vanguard' && m.hp > 0);
        let vanguardInterceptIndex = 0;

        for (const mon of currentMonsters) {
          if (mon.isPreemptive) {
            const rawDmg = Math.max(10, Math.floor(mon.derivedStats.meleeAtk.max * 0.8));
            let targetDefender: MissionMemberRuntime;
            if (vanguardInterceptIndex < livingVanguards.length) {
              targetDefender = livingVanguards[vanguardInterceptIndex];
              vanguardInterceptIndex++;
            } else {
              targetDefender = members.find(m => m.position === 'vanguard' && m.hp > 0)
                || members.find(m => (m.position === 'center' || m.position === 'midfielder') && m.hp > 0)
                || members.find(m => m.hp > 0)
                || playerMember;
            }
            const mitigation = SmoothMitigation.calculate(rawDmg, targetDefender.defense);
            targetDefender.hp = Math.max(0, targetDefender.hp - mitigation.finalDamage);
            if (mitigation.enduranceMarks > 0) {
              targetDefender.contributionMarks.endurance += mitigation.enduranceMarks;
              totalSettlementMarks.endurance += mitigation.enduranceMarks;
            } else {
              targetDefender.contributionMarks.endurance += 1;
              totalSettlementMarks.endurance += 1;
            }
            if (mitigation.mercyMarks > 0) {
              targetDefender.contributionMarks.mercy += mitigation.mercyMarks;
              totalSettlementMarks.mercy += mitigation.mercyMarks;
            }
            pushEvent({
              type: 'COMBAT_PREEMPTIVE',
              actorId: String(mon.id),
              actorName: mon.name,
              targetId: targetDefender.characterId,
              targetName: targetDefender.name,
              damage: mitigation.finalDamage,
              absorbedDamage: mitigation.absorbedDamage,
              remainingHp: targetDefender.hp,
              maxHp: targetDefender.maxHp,
              marksGained: { endurance: mitigation.enduranceMarks || 1 }
            });
            mon.isPreemptive = false;
          }
        }

        const combatMembers = members.filter(mem => mem.currentAction === 'combat' && mem.hp > 0);
        const aliveEnemies = currentMonsters.filter(mon => mon.currentHp > 0);
        interface CombatQueueItem {
          type: 'member' | 'enemy';
          memberEntity?: MissionMemberRuntime;
          enemyEntity?: MonsterTokenEntity & { impactedBySkill?: boolean };
          actionSpeed: number;
          level: number;
        }
        const combatQueue: CombatQueueItem[] = sortEntitiesByActionPriority([
          ...combatMembers.map(m => ({ type: 'member' as const, memberEntity: m, actionSpeed: m.actionSpeed, level: m.level })),
          ...aliveEnemies.map(e => ({ type: 'enemy' as const, enemyEntity: e, actionSpeed: e.actionSpeed || e.derivedStats?.actionGauge || 10, level: e.attributes.VIT > 20 ? 3 : 1 }))
        ]);

        for (const item of combatQueue) {
          if (item.type === 'member') {
            const m = item.memberEntity!;
            if (m.hp <= 0) continue;
            const targetMon = currentMonsters.find(mon => mon.currentHp > 0);
            if (targetMon) {
              const tacticalAction: TacticalAction = m.currentAction === 'combat' ? 'counter'
                : m.currentAction === 'search' ? 'scout'
                : m.currentAction === 'work' ? 'work' : 'support';

              const memberSkills = SEEDED_SKILLS.filter(s => learnedSkills.includes(s.id));
              const filteredSkills = filterSkillsByMicroStepAndPosition(memberSkills, tacticalAction, m.position as any);
              const remainingAg = Math.max(0, m.maxActionGauge - m.currentActionGauge);
              const resolution = resolveExecutableOrFallbackSkill(filteredSkills, remainingAg, m.mp, tacticalAction, {
                thresholdContext: {
                  hpPct: Math.round((m.hp / m.maxHp) * 100),
                  mpPct: Math.round((m.mp / m.maxMp) * 100),
                  enemyCount: currentMonsters.filter(mon => mon.currentHp > 0).length,
                  hostileCount: currentMonsters.filter(mon => mon.currentHp > 0).length
                }
              });
              if (!resolution) continue;
              const candidateSkillDef = resolution.skillDef || SEEDED_SKILLS.find(s => s.id === 'SK10101');

              const baseAtk = m.derivedStats?.meleeAtk?.max || (m.derivedStats as any)?.physicalAtk?.max || 25;
              let skillDmg = Math.floor(baseAtk * 1.3);

              if (candidateSkillDef && candidateSkillDef.effects) {
                for (const eff of candidateSkillDef.effects) {
                  if (eff.type === 'damage') {
                    const dmgRes = executeSkillDamage(eff, m.attributes, baseAtk);
                    skillDmg = dmgRes.totalDamage;
                  } else if (eff.type === 'apply_attachment') {
                    if (eff.targetScope === 'single_enemy' || eff.targetScope === 'all_enemies') {
                      (targetMon as any).activeAttachments = executeSkillApplyAttachment(eff, (targetMon as any).activeAttachments || []);
                    } else {
                      m.activeAttachments = executeSkillApplyAttachment(eff, m.activeAttachments || []);
                    }
                  }
                }
              }

              m.currentActionGauge += resolution.agCost;
              m.mp = Math.max(0, m.mp - resolution.mpCost);

              targetMon.currentHp = Math.max(0, targetMon.currentHp - skillDmg);
              (targetMon as any).impactedBySkill = true;
              m.contributionMarks.might += 1;
              totalSettlementMarks.might += 1;

              if (targetMon.currentHp <= 0) {
                const removal = processHostileRemoval({
                  id: String(targetMon.id),
                  kind: 'hostile',
                  name: targetMon.name,
                  hp: 0,
                  maxHp: targetMon.derivedStats?.maxHp || 100
                }, 'defeated');
                if (removal.spawnedCarcass) {
                  tickLogs.push(`[擊破] 擊倒【${targetMon.name}】，原地遺留【${removal.spawnedCarcass.name}】！`);
                }
              }
              pushEvent({
                type: 'COMBAT_ATTACK',
                actorId: m.characterId,
                actorName: m.name,
                targetName: targetMon.name,
                damage: skillDmg,
                marksGained: { might: 1 }
              });
            }
          } else {
            const mon = item.enemyEntity!;
            if (mon.currentHp <= 0) continue;
            const livingMembers = members.filter(mem => mem.hp > 0);
            if (livingMembers.length > 0) {
              const targetMember = livingMembers.find(mem => mem.position === 'vanguard') || livingMembers[0];
              const rawDmg = Math.max(8, Math.floor(mon.derivedStats.meleeAtk.max * 0.6));
              const mitigation = SmoothMitigation.calculate(rawDmg, targetMember.defense);
              targetMember.hp = Math.max(0, targetMember.hp - mitigation.finalDamage);
              if (mitigation.enduranceMarks > 0) {
                targetMember.contributionMarks.endurance += mitigation.enduranceMarks;
                totalSettlementMarks.endurance += mitigation.enduranceMarks;
              }
              if (mitigation.mercyMarks > 0) {
                targetMember.contributionMarks.mercy += mitigation.mercyMarks;
                totalSettlementMarks.mercy += mitigation.mercyMarks;
              }
              pushEvent({
                type: 'COMBAT_PREEMPTIVE',
                actorId: String(mon.id),
                actorName: mon.name,
                targetName: targetMember.name,
                damage: mitigation.finalDamage,
                absorbedDamage: mitigation.absorbedDamage,
                marksGained: { endurance: mitigation.enduranceMarks || 1 }
              });
            }
          }
        }

        const workMembers = sortEntitiesByActionPriority(members.filter(mem => mem.currentAction === 'work'));
        const uncontrolledEnemiesCount = currentMonsters.filter(mon => mon.currentHp > 0 && (mon.isPreemptive || !mon.impactedBySkill)).length;

        for (const m of workMembers) {
          const mSkills = SEEDED_SKILLS.filter(s => learnedSkills.includes(s.id));
          const filtered = filterSkillsByMicroStepAndPosition(mSkills, 'work', m.position as any);
          const remAg = Math.max(0, m.maxActionGauge - m.currentActionGauge);
          const resolution = resolveExecutableOrFallbackSkill(filtered, remAg, m.mp, 'work', {
            thresholdContext: {
              hpPct: Math.round((m.hp / m.maxHp) * 100),
              mpPct: Math.round((m.mp / m.maxMp) * 100),
              resourceTokenCount: currentResources.length,
              envTokenCount: currentEnvironments.length
            }
          });
          if (!resolution) continue;
          const skillDef = resolution.skillDef;
          m.currentActionGauge += resolution.agCost;
          m.mp = Math.max(0, m.mp - resolution.mpCost);

          const isMovePhase = phase.phaseName.includes('移動') || (phase as any).phaseType === 'MOVE';
          if (isMovePhase) {
            if (currentEnvironments.length > 0) {
              const env = currentEnvironments.shift()!;
              executeEnvironmentToken(env, m.characterId);
              m.contributionMarks.diligence += 1;
              totalSettlementMarks.diligence += 1;
              pushEvent({
                type: 'WORK_HARVEST',
                actorId: m.characterId,
                actorName: m.name,
                actionId: skillDef?.id || resolution.id,
                detail: `排除環境障礙【${env.name}】，獲得勤勞標記！`,
                marksGained: { diligence: 1 }
              });
            }
            continue;
          }

          let harvestedCount = 0;

          if (currentEnvironments.length > 0) {
            const env = currentEnvironments.shift()!;
            executeEnvironmentToken(env, m.characterId);
            m.contributionMarks.diligence += 1;
            totalSettlementMarks.diligence += 1;
            pushEvent({
              type: 'WORK_HARVEST',
              actorId: m.characterId,
              actorName: m.name,
              actionId: skillDef?.id || resolution.id,
              detail: `排除環境障礙【${env.name}】，獲得勤勞標記！`,
              marksGained: { diligence: 1 }
            });
          }

          const maxHarvest = skillDef?.effects?.find(e => e.type === 'gather_resource')?.baseYield || 2;
          while (currentResources.length > 0 && harvestedCount < maxHarvest) {
            const res = currentResources.shift()!;
            allGatheredItems.push({ id: res.itemKey, name: res.name, quantity: 1, sellPrice: res.sellPrice });
            totalSettlementMarks.greed = (totalSettlementMarks.greed || 0) + 1;
            harvestedCount++;
          }

          if (harvestedCount > 0) {
            const effectiveYield = Math.max(0, harvestedCount - uncontrolledEnemiesCount);
            if (uncontrolledEnemiesCount > 0) {
              tickLogs.push(`[作業干擾] 戰場存在 ${uncontrolledEnemiesCount} 隻未受控敵對干擾，${m.name} 採集取得 ${harvestedCount} 處素材，淨結算 ${effectiveYield} 份作業產出！`);
              if (effectiveYield === 0) {
                pushEvent({
                  type: 'WORK_INTERFERENCE',
                  actorId: m.characterId,
                  actorName: m.name,
                  actionId: skillDef?.id || resolution.id,
                  detail: `受到 ${uncontrolledEnemiesCount} 隻未受控敵對干擾，本次作業未能取得淨收益。`
                });
              }
            }

            if (effectiveYield > 0) {
              m.contributionMarks.harvest += effectiveYield;
              totalSettlementMarks.harvest = (totalSettlementMarks.harvest || 0) + effectiveYield;
              pushEvent({
                type: 'WORK_HARVEST',
                actorId: m.characterId,
                actorName: m.name,
                actionId: skillDef?.id || resolution.id,
                detail: '目標階段作業採集，獲得【豐收】標記！',
                marksGained: { harvest: effectiveYield }
              });
            }

            const hasPreservation = learnedSkills.includes('SK50107') || learnedSkills.includes('SK50103') || learnedSkills.includes('SK50105');
            if (hasPreservation && (totalSettlementMarks.greed || 0) > 0) {
              const converted = Math.min(2, totalSettlementMarks.greed);
              totalSettlementMarks.greed -= converted;
              totalSettlementMarks.temperance = (totalSettlementMarks.temperance || 0) + converted;
              m.contributionMarks.temperance = (m.contributionMarks.temperance || 0) + converted;
              pushEvent({
                type: 'WORK_HARVEST',
                actorId: m.characterId,
                actorName: m.name,
                actionId: skillDef?.id || resolution.id,
                detail: `精細封存打包，將 ${converted} 枚貪婪標記轉化為【節制】標記！`,
                marksGained: { temperance: converted }
              });
            }
          }
        }

        // Attachment Tick Lifecycle
        for (const m of members) {
          if (!m.activeAttachments) m.activeAttachments = [];
          if (m.hp > 0 && m.activeAttachments.length > 0) {
            const { netHpDelta, mpDelta, dotDamage } = resolveAttachmentDotHot(m.activeAttachments, m.maxHp);
            if (netHpDelta !== 0) m.hp = Math.max(0, Math.min(m.maxHp, m.hp + netHpDelta));
            if (mpDelta !== 0) m.mp = Math.max(0, Math.min(m.maxMp, m.mp + mpDelta));
            if (dotDamage > 0) {
              pushEvent({
                type: 'COMBAT_PREEMPTIVE',
                actorId: m.characterId,
                actorName: m.name,
                targetName: m.name,
                damage: dotDamage,
                detail: `受到狀態週期傷害 ${dotDamage} 點！`
              });
            }
            const exploded = evaluateStackExplosions(m.activeAttachments);
            m.activeAttachments = processAttachmentExpiryTick(exploded.updatedAttachments);
          }
        }

        currentMonsters = currentMonsters.filter(mon => mon.currentHp > 0);
        const hpPercentages: Record<string, number> = {};
        for (const m of members) {
          const hpPct = Math.max(0, Math.floor((m.hp / m.maxHp) * 100));
          hpPercentages[m.characterId] = hpPct;
          if (m.isNpc && m.name === '希魯魯') {
            hpPercentages['hiruru'] = hpPct;
          }
        }

        const tickState: MissionTickState = {
          tickNumber: globalTickNumber,
          phaseIndex: phase.phaseIndex,
          phaseName: phase.phaseName,
          logs: tickLogs,
          logEvents: tickLogEvents,
          activeMonsters: [...currentMonsters],
          activeResources: [...currentResources],
          activeEnvironments: [...currentEnvironments],
          activeBlankTokens: [...currentBlankTokens],
          settlementMarks: { ...totalSettlementMarks },
          playerHpPercent: hpPercentages[playerMember.characterId] || 100,
          memberHpPercentages: hpPercentages
        };
        tickStates.push(tickState);
        allLogs.push(...tickLogs);
      }
    }

    // -------------------------------------------------------------
    // FINAL SETTLEMENT (Loot & Ranking)
    // -------------------------------------------------------------
    const isSuccess = members.every(m => m.hp > 0);
    let restUntil: string | undefined;
    if (!isSuccess) {
      restUntil = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
      allLogs.push(`[休養] 隊伍全滅/遠征潰敗，全員進入 2 小時休養期 (至 ${restUntil})。`);
    }

    const ranking = members.map(m => ({
      name: m.name,
      totalMarks: Object.values(m.contributionMarks).reduce((a, b) => a + b, 0),
      role: m.role
    })).sort((a, b) => b.totalMarks - a.totalMarks);

    const companionNpc = members.find(m => m.isNpc);
    const speaker = companionNpc ? companionNpc.name : '委託管理員';
    const dialogueText = isSuccess
      ? (companionNpc ? '大家辛苦了！這次委託圓滿達成，採集與調查成果非常豐碩。' : '委託確認完成，報酬與標記已完成結算。')
      : (companionNpc ? '傷勢太重了...大家先撤退回醫務所休養吧，身體要緊！' : '隊伍全滅撤退，請先休養以重整旗鼓。');

    return {
      success: isSuccess,
      totalTicks: globalTickNumber,
      tickStates,
      finalLogs: allLogs,
      logEvents: allLogEvents,
      rewardSilver: commission.rewardSilver || 1000,
      rewardReputation: commission.rewardReputation || 5,
      rewardExp: commission.rewardExp || 160,
      gatheredItems: allGatheredItems,
      contributionRanking: ranking,
      settlementMarks: { ...totalSettlementMarks },
      settlementDialogue: { speaker, text: dialogueText },
      restUntil
    };
  }
}
