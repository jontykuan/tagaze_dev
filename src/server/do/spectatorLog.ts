import type { MissionSession} from '../db/inMemoryDb';
import type { VotingEventRow} from '../db/d1Store';

/**
* 觀戰日誌（A 案第 6 步；K 2026-12-11 10:16 定案，10:38 修正）
*
* - 進行中：觀戰的主人只能看到簡要 log＝委託現況快照（當前標記數量、
* 自己與隊伍成員狀態），不是逐 tick 歷史。10:16 的「每 tick 一行」
* 定義作廢；last_seen_tick 指標不再需要。快照由 GameRoom DO 在讀取時
* 從 D1 現況組合，不另存欄位。
* - 結束後：詳細報告（CommissionReportData）寫入 D1，含完整每 tick 拆分
* （5 步代幣鏈日誌）、結算標記與投票紀錄。
* - 簡要限制只針對觀戰的主人，不針對正在玩的 Muse（它走完整狀態）。
* 本檔為純函式，可直接單元測試。
*
* 備註：快照的「當前標記數量」採用 pool.getCounts() 全量（結算標記、
* 敵對殘量、環境殘量）。10:16 曾排除確切敵人數量，10:38 改寫定義時
* 未重申該排除，字面解讀為含敵對殘量；若 K 要恢復排除，改
* buildBriefSnapshot 的 marks 組合即可（見回報）。
*/

export interface BriefSnapshotMember {
characterId: string;
name: string;
role?: string;
isLeader?: boolean;
// 成員在委託中的狀態。目前 tick 流程不持久化每名成員 HP
// （每 tick 從 maxHp 重建參與者），故只有 in_mission 一種狀態；
// 若日後要顯示 HP，session 須另存成員狀態（第 7 步以上決定）。
status: 'in_mission';
}

export interface BriefSnapshot {
missionId: string;
currentTick: number;
maxTicks: number;
status: string;
destination: string;
view: 'brief';
/** 當前標記數量：pool.getCounts()（結算標記、敵對殘量、環境殘量等）。 */
marks: Record<string, unknown>;
/** 自己與隊伍成員狀態：身分、崗位、是否隊長、在委託中。刻意不含
* 每名成員的標記拆分與戰利品（那是結束後詳細報告的內容）。 */
members: BriefSnapshotMember[];
}

/** 組合委託現況快照（簡要 log）。純函式，GameRoom 讀取時呼叫。 */
export function buildBriefSnapshot(args: {
missionId: string;
currentTick: number;
maxTicks: number;
status: string;
destination: string;
marks: Record<string, unknown>;
members: Array<{ characterId: string; name: string; role?: string; isLeader?: boolean }>;
}): BriefSnapshot {
const { missionId, currentTick, maxTicks, status, destination, marks, members } = args;
return {
missionId,
currentTick,
maxTicks,
status,
destination,
view: 'brief',
marks,
members: members.map((m) => ({
characterId: m.characterId,
name: m.name,
role: m.role,
isLeader: m.isLeader,
status: 'in_mission' as const
}))
};
}

/** tick 標頭：`=== 第 N 輪結算 (Tick N/M) ===`（見 tickScheduler.ts）。 */
const TICK_HEADER = /^=== 第 (\d+) 輪結算 \(Tick \d+\/\d+\) ===$/;

/**
* 把完整 logs 按 tick 標頭切分。標頭前的行（出發行）歸入 tick 0。
* 供 CommissionReport 的完整每 tick 拆分使用。
*/
export function splitLogsByTick(logs: string[]): Array<{ tick: number; logs: string[]}> {
const ticks: Array<{ tick: number; logs: string[]}> = [];
let current: { tick: number; logs: string[]} = { tick: 0, logs: []};
ticks.push(current);
for (const line of logs) {
const m = line.match(TICK_HEADER);
if (m) {
current = { tick: Number(m[1]), logs: [line]};
ticks.push(current);
} else {
current.logs.push(line);
}
}
return ticks;
}

export interface CommissionReportData {
missionId: string;
partyId: string;
destination: string;
status: string;
maxTicks: number;
completedTick: number;
settlementMarkers: Record<string, number>;
ticks: Array<{ tick: number; logs: string[]}>;
votes: Array<{
id: string;
title: string;
status: string;
resolvedOptionId?: string;
options: Array<{ id: string; text: string; voteCount: number}>;
votedCharacterIds: string[];
}>;
restUntil?: string;
pendingLeaderLoot?: Array<{ itemId: string; quantity: number }>;
createdAt: string;
}

/** 組裝結算時的詳細報告（完整每 tick 拆分、投票紀錄、結算）。 */
export function buildCommissionReport(
session: MissionSession,
votes: VotingEventRow[],
settlementMarkers: Record<string, number>
): CommissionReportData {
return {
missionId: session.id,
partyId: session.partyId,
destination: session.destination,
status: session.status,
maxTicks: session.maxTicks,
completedTick: session.currentTick,
settlementMarkers,
ticks: splitLogsByTick(session.logs),
votes: votes.map((v) => ({
id: v.id,
title: v.title,
status: v.status,
resolvedOptionId: v.resolvedOptionId,
options: (JSON.parse(v.optionsJson) as Array<{ id: string; text: string; voteCount: number}>).map(
(o) => ({ id: o.id, text: o.text, voteCount: o.voteCount})
),
votedCharacterIds: JSON.parse(v.votedCharacterIdsJson) as string[]
})),
restUntil: session.restUntil,
createdAt: new Date().toISOString()
};
}
