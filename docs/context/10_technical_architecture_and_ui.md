# 技術與展示架構規範 (Technical Architecture & UI Principles)

## 1. 手機終端主畫面垂直排版層次 (Mobile Vertical Layout)

```
[頂部動態視圖 (Dynamic Upper Pane)]
 ├── 【Story 頁籤】
 │    ├── [頂部] 劇情回顧 (StoryChronicleTree - 可展開/收合)
 │    └── [下方] 劇情對話卡 (StoryDialogueCard - 全框點擊推進 ▼)
 ├── 【Action 頁籤】
 │    ├── 當前城鎮與動態分區按鈕 (TownFacilityDirectory - 純資料驅動)
 │    └── 手風琴設施展開 -> 駐留 NPC -> 互動面板 (NpcInteractionPanel)
 ├── 【Party 頁籤】
 │    ├── 當前區域委託清單 -> 點選彈出 [承接] / [取消] 抽屜 (PartyBoardSection)
 │    ├── 右上角 [創建隊伍] 按鈕
 │    └── 隊伍整備大廳 (出發機制、分配契約、5崗位配置) -> 委託歷程 (CommissionSessionScreen)
 └── 【Menu 頁籤】
      ├── 基礎屬性 & 屬性加點 (StatusSubTab)
      ├── 13 部位裝備管理 (EquipSubTab)
      ├── 背包物品使用/販售 (InventorySubTab)
      ├── 技能裝備配置 (SkillSubTab)
      ├── 羈絆夥伴與模擬好友 (BoundSubTab) - 測試版本提供 7 位模擬真人玩家以供組隊測試
      ├── 任務日誌追蹤 (QuestSubTab)
      ├── 系統郵件收發 (MailSubTab)
      └── 系統環境設置 (SetupSubTab)
─────────────────────────────────────────────────────────────────
[導航頁籤列 (TopTabBar)] - 位於中央，緊鄰聊天室上方
 [Story] | [Action] | [Party] | [Menu] | [Region]
─────────────────────────────────────────────────────────────────
[下部通訊視圖 (IrcChatPane)] - 底部 40% 高度
 [城鎮頻道] / [隊伍頻道] / [全域廣播]
```

---

## 2. 六大跨模組連動合約 (Cross-Module Interaction Contracts)

1. **【Action -> Story】NPC 對話推進**：與主線目標 NPC 完成對話後，自動完成事件鎖並於 1.2 秒後平滑切換回 `[Story]` 頁籤推進下一幕。
2. **【Party -> IRC】隊伍頻道切換**：建立或加入隊伍時，底層自動將 IRC 聊天室切換為 `party` 頻道，並接收隊員動態廣播。
3. **【Story -> Menu】劇情道具與裝備發放**：對話推進至特定贈予節點時，自動呼叫 `terminalStore.grantNarrativeItems` 寫入背包。
4. **【Party -> Story】第一次委託救援主線連動**：完成第 4 節希魯魯大救援委託結算後，自動觸發 `completeAct('act_04')` 並推進至 Act 05。

---

## 3. UI 簡約設計原則 (Minimalist UI Guidelines)

- **禁止自行添加括號引導詞**：不得任意添加未經指示的操作提示（如 `(點擊崗位或階段可調整)`、`(超額)` 等）。
- **任務目標精簡指示**：目標設施與人物一律僅使用 `* ` 星號後綴作為引導（如 `[公會酒館] *`、`[巴尼] *`），禁止附加多餘標籤。
- **崗位超額錯誤指示**：崗位配置超出限制時統一顯示為 `[崗位設定錯誤]`，按鈕以紅框高亮，不使用多餘冗長文本。
- **結算清單逐筆原始呈現**：獲得道具一律依序條列（如 `- 晨星淚 x1`），不進行加總也不附帶括號道具說明。
- **Zero-Emoji Enforcement**: 全專案所有程式碼、UI 顯示字串、日誌、對話腳本嚴格禁止 Unicode Emoji。
