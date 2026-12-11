# 5. 原子化事件鎖狀態機與標準實體識別碼規範 (Atomic EventLock & Canonical Entity Registry)

Date: 2026-08-24

## Status

Accepted

## Context

在《TAGAZE》的主線任務、支線委託與非同步城鎮互動中，對話推進、設施行動、裝備穿戴與組隊出征頻繁交織。
先前曾發生因個別 NPC ID 命名不一致（例如 oka vs oca）或以硬編碼條件跳過通用評估器，導致事件鎖無法正常比對與開鎖的缺陷。

## Decision

1. **唯一標準 NPC 與設施實體識別碼註冊表 (Canonical Entity Registry)**：
   - 所有 NPC 與設施實體必須嚴格使用 CONTEXT.md 中定義的單一標準 ID（如 oca, 	otoro, lemei, 	eyna, arney, hiruru, eja）。
   - 禁止在不同資料庫表格、章節腳本或 UI 元件中使用非標準拼寫或別名。

2. **10 大原子化條件鎖 (The 10 Atomic EventLock Types)**：
   - 任務進度條件判定一律透過 src/domain/event/eventLock.ts 的 evaluateEventLock 進行黑板上下文比對：
     - TALK_NPC: 與指定 NPC 對話，達成後立即結案並自動轉跳回 [story]。
     - EQUIP_GEAR: 穿戴指定或任意裝備，由玩家於 [menu] 完成後手動回 [story]。
     - LEVEL_GTE / LEVEL_LTE: 等級上下限門檻。
     - HOLD_ITEM: 持有道具與數量。
     - FORM_PARTY: 處於組隊出征狀態。
     - HOLD_TITLE: 獲得成就稱號。
     - EQUIP_SKILL / HOLD_SKILL: 裝備/習得技能。
     - COMPLETE_STANDARD_MISSION: 完成 8-Tick 標準出征地下城。

3. **領域持久化規範 (Domain Maintenance Invariant)**：
   - 任何涉及實體 ID、條件鎖類型、數值公式或架構變更，必須同步更新 CONTEXT.md 與對應 ADR，確保領域語言 (Ubiquitous Language) 與代碼庫 100% 絕對一致。

## Consequences

- 徹底消滅因 ID 拼寫分歧導致的事件鎖失效。
- 確立「資料庫/黑板驅動」的主線推進機制，支援零 Hardcode 與未來動態章節載入。
