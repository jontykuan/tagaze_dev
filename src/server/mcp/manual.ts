import { MCP_MANUAL_ENTRIES, findManualEntry, listManualTopics } from '../../data/mcpManual';
import type { ManualEntry } from '../../data/mcpManual';

/**
 * [STEP8] 手冊工具的薄查詢層：條目正本在資料層
 *（src/data/mcpManual.ts，轉寫自 GLOSSARY 與已確認設計決定），
 * 本檔只做查詢，不含任何手冊本文。
 */
export function getManualEntry(topic: string): ManualEntry | undefined {
  return findManualEntry(topic);
}

export function getManualTopics(): Array<{ topic: string; title: string; source: string }> {
  return listManualTopics();
}

export function getManualEntryCount(): number {
  return MCP_MANUAL_ENTRIES.length;
}
