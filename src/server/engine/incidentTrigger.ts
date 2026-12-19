import { D1Store } from '../db/d1Store';
import type { MasterCommission } from '../../data/commissions';
import { SEEDED_INCIDENTS } from '../../data/incidents';
import {
  evaluateIncidentTrigger,
  createIncidentVotingEvent,
  filterApplicableIncidents
} from '../../domain/event/incidentEngine';
import type {
  IncidentEvaluationContext,
  VotingOption
} from '../../domain/event/types';
import type { PhaseTokenPool } from '../../domain/pool/tokenPool';

/**
 * [第 3 項後續] incidentEngine 接進伺服器 tick 路徑的接線層（server tier）。
 *
 * 觸發條件／頻率一律遵循引擎既有規則與 docs/context/03，不發明新的：
 * - 只在階段轉換點判定：階段來自該委託的 phases（ticksCount 累計），
 *   不含最後一階段結束（結算點）。MissionSession 須有 commissionId
 *   （migration 0007；出發時由呼叫端帶入），否則無法判定、跳過。
 * - 單一委託至多 1 次：以 D1 既有 VotingEvent 檢查（本委託已有事件
 *   列即跳過）。引擎本身的幾何遞減（triggeredIncidentCount ×0.5）
 *   在此硬上限下不生效——第 2 次評估不會發生。
 * - 後續轉換點機率遞增補償：文件只寫「依序遞增」，沒有數字；引擎
 *   沒有遞增輸入，reason 'standard_escalation' 從未被賦值，管線測
 *   試明言 tick 遞增已被移除（"Tick Escalation Removal"）。故不實作、
 *   不編造數字，見下方缺口。
 * - 隨機抽取完全刪除（K 2026-12-11 09:27 定案）：投票走既有
 *   voteHandler（castVote／resolveVotingEvent，隊長票權重 2、平票由
 *   captainDominantBias 決定）；incidentEngine 的 resolveIncidentChoice
 *   仍含 random_fallback 遺留死碼，本接線不用它。
 *
 * 評估 context 的資料來源（中性預設值皆明文記載）：
 * - regionId：commission.regionId 原文傳入；commissionType：
 *   commission.type 原文傳入（未設即 ''）。
 * - currentMarks：本 tick 結算標記（session.settlementMarkers／
 *   tick 回傳 counts.settlement）。
 * - activeAttachments：{}——tick 路徑不載附件，無資料來源。
 * - currentGoalProgress：{demandKey:'', currentCount:0, targetCount:0}
 *   ——無目標／需求模型；進度落後補償項因此不生效。
 * - isCompletedGoal：false——無目標模型；池清空加成項因此不生效。
 * - activePoolCounts：池現況（hostiles＝敵對數、resources＝已揭示資
 *   源數），由 PhaseTokenPool 實取。
 * - passiveModifiers：{incidentChanceDelta:0}——無被動技能修正接線。
 * - partyLevelAvg：隊員角色等級平均（實取）。
 * - commissionRecommendedLevel：以 partyLevelAvg 充任——種子無
 *   minLevel／difficultyLevel／levelRequirement；輕敵加成項因此不
 *   生效（partyLevelAvg >= 自身＋5 恆假）。
 * - isIncidentPhase：false——分支替換未實作，永遠不在事件階段內。
 *
 * 已知缺口（不在本項編造，待 K／內容方定案）：
 * 1. 區域詞彙不匹配：委託 regionId 用 ankala_plains／ankala_sewers／
 *    mist_forest／timeyara_desert 等欄位區域名，事件 applicableRegions
 *    用 TW01001–TW01005／region_plains／region_forest／region_desert／
 *    region_sewers／region_mines／region_outskirts，兩套詞彙零重疊。
 * 2. 委託類型缺失：沒有任何種子委託設定 type／category；事件
 *    applicableCommissionTypes 要求 exploration／subjugation／
 *    gathering／transport／rescue 之一。filter 須區域與類型同時命中，
 *    故現況下候選恆為 0，事件永遠不會觸發——接線本身可驗（評估有跑、
 *    回傳帶 incident 資訊），觸發路徑由單元測試以合成委託驗證。
 * 3. 遞增補償無數字（見上）。
 * 4. 決議生效後 replacementPhases 無任何程式碼消費（分支替換未實作）；
 *    戰術中繼重調（docs 03 (3)2）亦未實作。
 */

/** tick 回傳／HTTP 回應／WS 廣播共用的事件資訊。 */
export interface TickIncidentInfo {
  /** 本 tick 是否走到引擎評估（只在階段轉換點且尚未觸發過）。 */
  evaluated: boolean;
  /** 評估未執行時的原因。 */
  skippedReason?: 'no_commission' | 'not_transition' | 'already_triggered';
  /** 評估執行時的候選事件數（engine filter 結果）。 */
  candidates?: number;
  /** 評估執行時的觸發率（engine 回傳；未觸發時也有）。 */
  triggerRate?: number;
  /** 評估執行時的 engine 原因。 */
  reason?: string;
  /** 是否建立了 VotingEvent。 */
  triggered: boolean;
  eventId?: string;
  incidentId?: string;
  title?: string;
}

/**
 * 階段轉換點：phases 的 ticksCount 累計，不含最後一階段結束（結算點）。
 * 例如 CM40001 階段 1＋1＋1 → [1, 2]；CM40002 階段 2＋4＋2 → [2, 6]。
 * 階段少於 2 個時無轉換點。
 */
export function phaseTransitionTicks(commission: MasterCommission): number[] {
  const phases = commission.phases ?? [];
  if (phases.length < 2) return [];
  const boundaries: number[] = [];
  let acc = 0;
  for (let i = 0; i < phases.length - 1; i++) {
    const n = phases[i].ticksCount;
    if (typeof n !== 'number' || n <= 0) continue;
    acc += n;
    if (!boundaries.includes(acc)) boundaries.push(acc);
  }
  return boundaries;
}

/** 該 tick 號是否為階段轉換點（tick 為剛完成的 tick 號）。 */
export function isPhaseTransitionTick(commission: MasterCommission, tick: number): boolean {
  return phaseTransitionTicks(commission).includes(tick);
}

export interface IncidentEvaluationInput {
  missionId: string;
  commission: MasterCommission | undefined;
  /** 剛完成的 tick 號（currentTick，tick 後）。 */
  tick: number;
  totalTicks: number;
  /** 本 tick 結算標記（tick 回傳 counts.settlement）。 */
  currentMarks: Record<string, number>;
  pool: PhaseTokenPool;
  partyLevelAvg: number;
  /** 建 VotingEvent 列時複製的平票決勝依據（來自 Party）。 */
  captainDominantBias: 'AGGRESSIVE' | 'CAUTIOUS';
  /** 測試用：強制擲骰值（engine 本身支援 forcedRoll；正式路徑不傳）。 */
  roll?: number;
}

function inferCommissionType(c: MasterCommission): string {
  if (c.type) return c.type;
  if (Array.isArray(c.types) && c.types.length > 0) return c.types[0];
  const cat = (c.category ?? '').toLowerCase();
  if (cat.includes('subjugation') || cat.includes('討伐') || cat.includes('戰鬥')) return 'subjugation';
  if (cat.includes('gather') || cat.includes('採集') || cat.includes('採礦')) return 'gathering';
  if (cat.includes('transport') || cat.includes('護衛') || cat.includes('運送')) return 'transport';
  if (cat.includes('rescue') || cat.includes('救援')) return 'rescue';
  return 'exploration';
}

function buildIncidentContext(input: IncidentEvaluationInput, triggeredIncidentCount: number): IncidentEvaluationContext {
  const commission = input.commission as MasterCommission;
  return {
    regionId: commission.regionId ?? '',
    commissionType: inferCommissionType(commission),
    commissionTypes: commission.types,
    allowRandomIncidents: commission.allowRandomIncidents,
    currentTick: input.tick,
    totalTicks: input.totalTicks,
    currentMarks: input.currentMarks,
    // tick 路徑不載附件：中性預設。
    activeAttachments: {},
    // 無目標／需求模型：中性預設（進度落後補償項不生效）。
    currentGoalProgress: { demandKey: '', currentCount: 0, targetCount: 0 },
    hasIncidentTriggered: triggeredIncidentCount > 0,
    triggeredIncidentCount,
    // 無目標模型：池清空加成項不生效。
    isCompletedGoal: false,
    // 分支替換未實作：永遠不在事件階段內。
    isIncidentPhase: false,
    activePoolCounts: {
      hostiles: input.pool.getEnemies().length,
      resources: input.pool.getResources().length
    },
    // 無被動技能修正接線：中性預設。
    passiveModifiers: { incidentChanceDelta: 0 },
    partyLevelAvg: input.partyLevelAvg,
    // 種子無建議等級：以隊伍平均充任，輕敵加成項不生效。
    commissionRecommendedLevel: input.partyLevelAvg
  };
}

/**
 * tick 後的事件評估（由 GameRoom.advanceOneTick 在 tick 完成後呼叫）：
 * 守門（無委託／非轉換點／已觸發過）→ 引擎評估 → 觸發時建 VotingEvent
 * 列（選項帶 stance 供平票決勝用，15 分鐘窗口由
 * createIncidentVotingEvent 定為建立＋15 分鐘）。
 * 本函式不寫 session logs、不廣播——呼叫端依回傳決定。
 */
export async function evaluateIncidentAfterTick(
  store: D1Store,
  input: IncidentEvaluationInput
): Promise<TickIncidentInfo> {
  if (!input.commission) {
    return {
      evaluated: false,
      triggered: false,
      candidates: 0,
      triggerRate: 0,
      reason: 'no_commission',
      skippedReason: 'no_commission'
    };
  }
  const transitions = phaseTransitionTicks(input.commission);
  const isTransition = transitions.length > 0
    ? transitions.includes(input.tick)
    : (input.commission.allowRandomIncidents === true && input.totalTicks >= 4 && (input.tick === 2 || input.tick === 5));
  if (!isTransition) {
    return {
      evaluated: false,
      triggered: false,
      candidates: 0,
      triggerRate: 0,
      reason: 'not_transition',
      skippedReason: 'not_transition'
    };
  }
  const existing = await store.listVotingEventsForMission(input.missionId);
  if (existing.length > 0) {
    return {
      evaluated: false,
      triggered: false,
      candidates: 0,
      triggerRate: 0,
      reason: 'already_triggered',
      skippedReason: 'already_triggered'
    };
  }

  const context = buildIncidentContext(input, existing.length);
  const candidates = filterApplicableIncidents(
    SEEDED_INCIDENTS,
    context.regionId,
    context.commissionTypes ?? context.commissionType,
    context.allowRandomIncidents ?? true
  ).length;
  const evalResult = evaluateIncidentTrigger(context, SEEDED_INCIDENTS, input.roll);

  if (!evalResult.shouldTrigger || !evalResult.selectedIncident) {
    return {
      evaluated: true,
      triggered: false,
      candidates,
      triggerRate: evalResult.triggerRate,
      reason: evalResult.reason
    };
  }

  const incident = evalResult.selectedIncident;
  const domainEvent = createIncidentVotingEvent(incident);
  // 選項帶 stance（choice.stance 結構附加，做法同 voting.ts tagStance；
  // VotingOption 型別無 stance 欄位，不改 types.ts），供平票決勝用。
  const options = domainEvent.options.map((opt, i) => {
    const stance = incident.choices[i]?.stance;
    const tagged = { ...opt } as VotingOption & { stance?: 'AGGRESSIVE' | 'CAUTIOUS' };
    if (stance) tagged.stance = stance;
    return tagged;
  });
  await store.createVotingEventRow({
    id: domainEvent.id,
    missionSessionId: input.missionId,
    title: domainEvent.title,
    description: domainEvent.description,
    optionsJson: JSON.stringify(options),
    status: 'voting',
    captainDominantBias: input.captainDominantBias,
    resolvedOptionId: undefined,
    votedCharacterIdsJson: '[]',
    createdAt: domainEvent.createdAt,
    expiresAt: domainEvent.expiresAt
  });

  return {
    evaluated: true,
    triggered: true,
    candidates,
    triggerRate: evalResult.triggerRate,
    reason: evalResult.reason,
    eventId: domainEvent.id,
    incidentId: incident.id,
    title: incident.title
  };
}
