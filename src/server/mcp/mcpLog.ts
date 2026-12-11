import type { D1Store } from '../db/d1Store';
import type { McpCaller } from './types';

/**
 * [STEP8] MCP 呼叫紀錄（設計決定 8 第 9 點；K 2026-12-11 10:38 定案）
 *
 * - 維運專用：釐清責任或回滾時使用；主人看不到（主人看到的是行動
 *   紀錄與觀戰視圖，不是 MCP 呼叫紀錄）。
 * - 粒度為完整呼叫：工具、參數、結果、時間戳。
 * - 保留 90 天滾動：寫入 D1 McpCallLog 表；刪除由第 7 步 Cron
 *   順帶執行（worker.ts runCronDispatch 內呼叫 pruneMcpCallLog，
 *   best-effort，不影響派發）。
 * - 參數內的密碼／權杖一律遮罩後才寫入，絕不存明文密碼。
 */

export const MCP_LOG_RETENTION_DAYS = 90;
export const MCP_LOG_MAX_RESULT_CHARS = 16000;

const SENSITIVE_ARG_KEYS = ['password', 'token', 'secret', 'apiKey', 'auth'];

export function redactMcpArgs(args: unknown): unknown {
  if (args === null || typeof args !== 'object') return args;
  if (Array.isArray(args)) return args.map((v) => redactMcpArgs(v));
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(args as Record<string, unknown>)) {
    const lower = k.toLowerCase();
    if (SENSITIVE_ARG_KEYS.some((s) => lower.includes(s.toLowerCase()))) {
      out[k] = '[REDACTED]';
    } else if (typeof v === 'object' && v !== null) {
      out[k] = redactMcpArgs(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export interface McpCallLogEntry {
  id: string;
  toolName: string;
  /** muse：muse_id；owner：owner:<userId>（維運可查，主人不見此表）。 */
  callerRef: string;
  callerRole: string;
  argsJson: string;
  resultJson: string;
  isError: boolean;
  createdAt: string;
}

export function callerRefForLog(caller: McpCaller): string {
  if (caller.role === 'muse') return caller.museId ?? 'muse:unknown';
  if (caller.role === 'owner') return `owner:${caller.ownerUserId ?? 'unknown'}`;
  return 'anonymous';
}

export function buildMcpCallLogEntry(
  toolName: string,
  args: unknown,
  caller: McpCaller,
  resultText: string,
  isError: boolean,
  now: Date = new Date()
): McpCallLogEntry {
  return {
    id: `mcplog_${now.getTime()}_${Math.random().toString(36).slice(2, 8)}`,
    toolName,
    callerRef: callerRefForLog(caller),
    callerRole: caller.role,
    argsJson: JSON.stringify(redactMcpArgs(args)),
    resultJson: resultText.slice(0, MCP_LOG_MAX_RESULT_CHARS),
    isError,
    createdAt: now.toISOString()
  };
}

/** 寫入一筆呼叫紀錄（best-effort：失敗不影響工具呼叫本身的回應）。 */
export async function logMcpCall(store: D1Store, entry: McpCallLogEntry): Promise<void> {
  try {
    await store.insertMcpCallLog(entry);
  } catch {
    // 紀錄失敗不應讓工具呼叫失敗；以 console 保留痕跡。
    console.log(`[MCP_LOG_FAILED] tool=${entry.toolName} caller=${entry.callerRef}`);
  }
}

/** 90 天滾動刪除：刪掉早於 now - 90 天的列，回傳刪除列數。 */
export async function pruneMcpCallLog(store: D1Store, now: Date = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - MCP_LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  return store.deleteMcpCallLogsBefore(cutoff.toISOString());
}
