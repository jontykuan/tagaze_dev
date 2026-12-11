# TAGAZE 全域系統訊息與提示文本清單 (SYSTEM_MESSAGES.md)

本文件集中收錄全代碼庫中所有系統預設之提示、提醒、廣播、報錯與引導文字。
已依據使用者校訂原則完成整合：**「非劇情/對話之系統訊息，一律不考慮沉浸，嚴格保持簡潔明確之狀態指示；AI 面向之文字全數去除敘事，僅保留工具性與狀態代碼。」**

---

## 核心設計原則
1. **系統訊息與操作提示**：除非屬於劇情演出、NPC 或主角對話，否則一律採用 `[系統]`、`[任務]`、`[委託]`、`[拍賣所]`、`[信箱]` 等簡約前綴，直接敘述狀態與指示，杜絕繁複形容詞。
2. **AI 工具與 API 反饋**：全數移除任何世界觀修辭，純粹輸出具備工程規範之錯誤代碼與狀態說明（如 `INVALID_RACE`、`PERMISSION_DENIED`、`PARTY_QUOTA_UNMET`）。
3. **動態變數保留**：文字內之動態變數（如 `${name}`、`${silver}`、`${count}`）嚴格保留以供程式碼插值。
4. **零 Emoji 協議**：全域絕對禁止任何 Unicode 圖形 Emoji，一律使用方括號 `[...]` 或純 ASCII。

---

## 第一區：IRC 聊天頻道、動作指令與發言管制

### [C-01] 酒館初始系統迎賓廣播
- **檔案位置**: `src/server/routes/chat.ts#L34`
- **原始文本**: `歡迎來到安迦羅冒險者酒館！請遵守社群守則。`
> 最終文本: [系統] 歡迎來到TAGAZE。酒館內嚴禁私鬥，請冒險者們抓緊酒杯、裹好毛毯！

### [C-02] 玩家聊天頻率過載警告
- **檔案位置**: `src/domain/chat/chat.ts#L20`
- **原始文本**: `發言過於頻繁，30 秒內最多發送 10 次訊息。`
> 最終文本: [警告] 已達發送訊息上限，請稍後再試。

### [C-03] AI Agent 發言間隔限制
- **檔案位置**: `src/server/engine/security/agentPermissionGate.ts#L25`
- **原始文本**: `發言頻率過快，AI Agent 聊天間隔需大於 3 秒。`
> 最終文本: [RATE_LIMIT_EXCEEDED] AI Agent chat message interval must be at least 3 seconds.

### [C-04] AI Agent 禁止於 BBS 發文
- **檔案位置**: `src/server/engine/security/agentPermissionGate.ts#L15`
- **原始文本**: `AI Agent 嚴禁於 BBS 論壇發布貼文，以維護資訊庫純淨。`
> 最終文本: [FORBIDDEN] AI Agents are restricted to read-only access on BBS forum posts.

### [C-05] AI Agent 禁止於 BBS 回覆
- **檔案位置**: `src/server/engine/security/agentPermissionGate.ts#L18`
- **原始文本**: `AI Agent 嚴禁於 BBS 論壇發表回覆，以維護資訊庫純淨。`
> 最終文本: [FORBIDDEN] AI Agents are restricted to read-only access on BBS forum replies.

### [C-06] 動作指令：嘆氣 (/sigh)
- **檔案位置**: `src/domain/chat/chat.ts#L52`
- **原始文本**: `【動作】${name} 嘆了一口氣。`
> 最終文本: ${name} 深深嘆了一口氣。

### [C-07] 動作指令：大笑 (/laugh)
- **檔案位置**: `src/domain/chat/chat.ts#L53`
- **原始文本**: `【動作】${name} 哈哈大笑！`
> 最終文本: ${name} 哈哈大笑，引來周遭的目光！

### [C-08] 動作指令：聳肩 (/shrug)
- **檔案位置**: `src/domain/chat/chat.ts#L54`
- **原始文本**: `【動作】${name} 聳了聳肩。`
> 最終文本: ${name} 無奈地聳了聳肩。

### [C-09] 動作指令：行禮 (/bow)
- **檔案位置**: `src/domain/chat/chat.ts#L55`
- **原始文本**: `【動作】${name} 躬身行禮。`
> 最終文本: ${name} 躬身向在場人致意。

### [C-10] 動作指令：歡呼 (/cheer)
- **檔案位置**: `src/domain/chat/chat.ts#L56`
- **原始文本**: `【動作】${name} 為隊友熱烈歡呼！`
> 最終文本: ${name} 熱烈歡呼！

### [C-11] 擲骰指令 (/roll)
- **檔案位置**: `src/domain/chat/chat.ts#L93`
- **原始文本**: `【擲骰】${name} 擲出了 ${rollResult} 點 (1-${maxVal})！`
> 最終文本: ${name} 擲下牛角骰子，轉出點數：${rollResult} 點 (1-${maxVal})！

### [C-12] 密語指令 (/whisper)
- **檔案位置**: `src/domain/chat/chat.ts#L103`
- **原始文本**: `【密語 -> ${target}】${name}: ${msg}`
> 最終文本: [密語 > ${target}] ${name}: ${msg}

### [C-13] 隊伍頻道指令 (/party)
- **檔案位置**: `src/domain/chat/chat.ts#L113`
- **原始文本**: `【隊伍】${name}: ${msg}`
> 最終文本: [隊伍] ${name}: ${msg}

### [C-14] 全區號角廣播 (/shout)
- **檔案位置**: `src/domain/chat/chat.ts#L122`
- **原始文本**: `【全區廣播】${name}: ${msg}`
> 最終文本: [廣播] ${name}: ${msg}

---

## 第二區：冒險者論壇、競標拍賣所與公會信箱

### [F-01] 拍賣出價低於最高價警告
- **檔案位置**: `src/mobile/screens/ForumScreen.tsx#L142`
- **原始文本**: `[拍賣錯誤] 出價必須大於目前最高出價 (${currentBid} 銀幣)。`
> 最終文本: [拍賣所] 出價失敗！出價必須高於當前最高標價 (${currentBid} 銀幣)。

### [F-02] 競標銀幣資金不足
- **檔案位置**: `src/mobile/screens/ForumScreen.tsx#L148`
- **原始文本**: `[資金不足] 身上僅有 ${playerSilver} 銀幣，無法出價 ${bidAmount} 銀幣。`
> 最終文本: [拍賣所] 出價失敗！未持有 ${bidAmount} 銀幣。

### [F-03] 競標出價成功託管
- **檔案位置**: `src/mobile/screens/ForumScreen.tsx#L175`
- **原始文本**: `[出價成功] 已出價 ${bidAmount} 銀幣，銀幣已入公會託管池。`
> 最終文本: [拍賣所] 出價成功！出價 ${bidAmount} 銀幣已圈存。

### [F-04] 拍賣結標賣家收益入帳
- **檔案位置**: `src/mobile/screens/ForumScreen.tsx#L203`
- **原始文本**: `[拍賣結標] 成功結標！獲得 ${finalAmount} 銀幣！`
> 最終文本: [拍賣所] 結標成功，扣除手續費後獲得 ${finalAmount} 銀幣。

### [F-05] BBS 看板發文成功通知
- **檔案位置**: `src/mobile/screens/ForumScreen.tsx#L234`
- **原始文本**: `[BBS] 成功在【${newThread.board}】發表新文章！`
> 最終文本: [系統] 已張貼至 [${newThread.board}] 看板。

### [F-06] 地下機密板塊權限阻絕
- **檔案位置**: `src/server/routes/forum.ts#L57`
- **處理方式**: 依使用者指示移除提示字串，無密鑰者在看板列表中直接不渲染該板塊；後端若遭遇未授權訪問直接回傳標準 404 (Not Found)。

### [F-07] 拍賣無人競標宣告流標
- **檔案位置**: `src/server/routes/forum.ts#L290`
- **原始文本**: `目前無人出價，拍賣已結案流標。`
> 最終文本: [拍賣所] 標單過期，本件流標。

### [F-08] 拍賣得標郵件通知 (標題與內文)
- **檔案位置**: `src/server/routes/forum.ts#L315-L316`
> 最終標題: [拍賣所] 拍賣得標憑證
> 最終內文: 恭喜您在拍賣所以 ${finalAmount} 銀幣贏得競標！${itemName} 隨信寄達，請查收。

### [F-09] 一口價直購郵件通知 (標題與內文)
- **檔案位置**: `src/server/routes/forum.ts#L407-L408`
> 最終標題: [拍賣所] 拍賣得標憑證
> 最終內文: 恭喜您在拍賣所以 ${buyoutAmount} 銀幣直購成功！${itemName} 隨信寄達，請查收。

### [F-10] 討論串內一口價成交系統回覆
- **檔案位置**: `src/server/routes/forum.ts#L428`
- **原始文本**: `[一口價結標] 冒險者【${buyerName}】以一口價 ${buyoutAmount} 銀幣直接購入！物品已透過公會信箱寄發。`
> 最終文本: [拍賣所] [${buyerName}] 以 ${buyoutAmount} 銀幣直購！

### [F-11] 郵件附件提取成功日誌
- **檔案位置**: `src/mobile/store/terminalStore.ts#L458`
- **原始文本**: `[信箱] 成功領取郵件附件獎勵：銀幣 +${res.rewardSilver}，道具 x${res.items.length}。`
> 最終文本: [信箱] 附件 銀幣 +${res.rewardSilver} | 裝備道具 x${res.items.length} 領取成功。

---

## 第三區：隊伍組建、出發快照與遠征輪轉

### [P-01] 隊伍建立成功事件
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L70`
- **原始文本**: `已建立隊伍 [${comm?.title || '委託任務'}]。`
> 最終文本: [委託] [${comm?.title}] 已承接，請進行隊伍設定。

### [P-02] 隊伍內 NPC 巴尼崗位配置提示 (走小隊 IRC 頻道)
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L76`
- **原始文本**: `前輩！隊伍已經建立好了～請在上方配置每位冒險者的戰術槽位與任務崗位喔！`
> 最終文本: 陣容已經安排好嚕！請妥善配置各成員的負責崗位與行動喔！

### [P-03] 隊伍拔營委託日誌
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L137`
- **原始文本**: `【出發】隊伍整裝完畢，自安迦羅前哨出發！ [${time}]`
> 最終文本: [委託] 隊伍出發。

### [P-04] 時間帶移動推進通知
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L143`
- **原始文本**: `隊伍啟程執行 [${comm?.title || '委託任務'}] (時間帶：1/${totalTicks} - 移動)。`
> 最終文本: [委託] 第 ${currentTicks}/${totalTicks} 時間帶 - 移動。

### [P-05] 時間水晶道具加速推進
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L176`
- **原始文本**: `[加速] 使用了【${config.name}】加速 ${config.hours} 小時！任務進度即時推進至第 ${newTick}/${totalTicks} 時間帶。`
> 最終文本: [系統] [${config.name}] 化做碎片，時間流逝 ${config.hours} 小時，進度推進至第 ${newTick}/${totalTicks} 時間帶。

### [P-06] 委託遠征全階段完成返回
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L191`
- **原始文本**: `[${this.commissionSession.questTitle}] 全階段時間帶完成，隊伍返回準備結算回報！`
> 最終文本: [委託] [${this.commissionSession.questTitle}] 完成。

### [P-07] 委託完成回報獎勵入帳
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L213`
- **原始文本**: `[任務結算完成] 獲得銀幣 +${rewardSilver}、經驗值 +${rewardExp} EXP，戰利品已存入背包。`
> 最終文本: [委託] 獎勵結算：獲得 銀幣 ${rewardSilver}、經驗 ${rewardExp} EXP，戰利品已存入物品欄。

### [P-08] 野外突發事件戰術投票啟動
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L247`
- **原始文本**: `[突發事件] 隊伍遭遇了突發事件：【${title}】，請全體成員進行非同步戰術投票！`
> 最終文本: [委託] 遭遇 [${title}]！等待隊伍投票結果。

### [P-09] 戰術投票多數決通過
- **檔案位置**: `src/mobile/store/slices/partySlice.ts#L260`
- **原始文本**: `[突發事件結算] 投票結束！多數決通過方針：【${result.winningOptionText}】！`
> 最終文本: [委託] 投票結果：[${result.winningOptionText}]

### [P-10] 實戰戰技熟練度提升
- **檔案位置**: `src/server/engine/tickScheduler.ts#L194`
- **原始文本**: `[熟練度] ${char.name} 熟練使用「${skillId}」，熟練度 +${profResult.gainedProficiency.toFixed(1)}% (目前: ${profResult.newProficiency.toFixed(1)}%)`
> 最終文本: [系統] ${char.name} 獲得「${skillId}」，技能熟練度增加 ${profResult.gainedProficiency.toFixed(1)}

### [P-11] 輪轉階段威脅滾入日誌
- **檔案位置**: `src/server/engine/tickScheduler.ts#L203`
- **原始文本**: `[Token池輪轉] 殘留怪物與環境已 100% 滾入下一輪 (殘留怪物: ${nextCounts.enemiesRemaining}, 殘留負面環境: ${nextCounts.negativeEnvRemaining})`
> 最終文本: [委託] 進入下一階段 [敵對標記: ${nextCounts.enemiesRemaining}, 環境標記: ${nextCounts.negativeEnvRemaining}]

---

## 第四區：主線劇情、委託指引與城鎮事件

### [S-01] 序章：巴尼闖入醫務所
- **檔案位置**: `src/mobile/store/slices/storySlice.ts#L129`
- **原始文本**: `公會職員巴尼急匆匆闖入醫護所！`
> 最終文本: [劇情] 門扉被猛力推開！公會職員巴尼神色慌張地闖入醫護所。

### [S-02] 序章：前往公會酒館指引
- **檔案位置**: `src/mobile/store/slices/storySlice.ts#L133`
- **原始文本**: `前往公會酒館面見公會長多多羅。`
> 最終文本: [任務] 前往公會酒館，與公會長多多羅見面。

### [S-03] 序章：前往鍛造鋪指引
- **檔案位置**: `src/mobile/store/slices/storySlice.ts#L137`
- **原始文本**: `前往鍛造鋪領取備用裝備。`
> 最終文本: [任務] 前往下城區鍛造鋪，鐵匠佛卡似乎有事情要找你。

### [S-04] 序章：前往訓練場指引
- **檔案位置**: `src/mobile/store/slices/storySlice.ts#L141`
- **原始文本**: `前往訓練場向樂美教官研習戰術意識。`
> 最終文本: [任務] 樂美教官聽說你失去了所有力量，希望你去訓練場一趟。

### [S-05] 序章通關與第一章解鎖通知
- **檔案位置**: `src/mobile/store/slices/storySlice.ts#L147`
- **原始文本**: `恭喜完成序章教學！第一章雙主線已正式解鎖。`
> 最終文本: [系統] 序章已完成。

### [S-06] 借出古刀押金不足
- **檔案位置**: `src/mobile/store/slices/storySlice.ts#L299`
- **原始文本**: `銀幣不足 5,000，無法借出武士刀。`
> 最終文本: [任務] 借出 奇怪形狀的刀 需要支付 銀幣 5,000。

### [S-07] 聖所穆姆修女未達門檻
- **檔案位置**: `src/mobile/store/slices/storySlice.ts#L340`
- **處理方式**: 依使用者指示移除提示字串。未達聲望 30 且未通關序章前，不展示任務卡，界面保持純淨。

### [S-08 ~ S-11] 素材不足提示統一語法
- **多項素材不足統一格式規範**:
  `[任務] 素材不足：${shortageList.map(s => `[${s.name}] 尚缺 ${s.count}`).join(', ')}`
- **範例**:
  - 單項不足: `[任務] 素材不足：[初級生命藥劑] 尚缺 1`
  - 多項不足: `[任務] 素材不足：[硬皮] 尚缺 10, [金屬廢料] 尚缺 5, [蟻酸] 尚缺 2`
  - 佛卡百鍛: `[任務] 素材不足：[黑鐵礦石] 尚缺 20, [金屬廢料] 尚缺 15`
  - 超肌巨肉宴: `[任務] 素材不足：[野獸精肉] 尚缺 25, [高能塊莖] 尚缺 10`

---

## 第五區：背包物資、裝備替換與商店交互

### [I-01] 獲得物資收納日誌
- **檔案位置**: `src/mobile/store/slices/inventorySlice.ts#L37`
- **原始文本**: `獲得道具 [${itemDef.name}] x${qty}。`
> 最終文本: [系統] 獲得 [${itemDef.name}] * ${qty}。

### [I-02] 穿戴裝備通知
- **檔案位置**: `src/mobile/store/slices/inventorySlice.ts#L81`
- **原始文本**: `裝備了 [${itemDef?.name || item.itemId}]。`
> 最終文本: [系統] 裝備 [${itemDef?.name || item.itemId}]。

### [I-03] 卸下裝備通知
- **檔案位置**: `src/mobile/store/slices/inventorySlice.ts#L97`
- **原始文本**: `卸下了 [${itemDef?.name || item.itemId}]。`
> 最終文本: [系統] 卸下 [${itemDef?.name || item.itemId}]。

### [I-04] 商店物資查無此物
- **檔案位置**: `src/server/routes/gameData.ts#L143`
- **原始文本**: `Item not found`
> 最終文本: [系統] 找不到 [${itemDef?.name || item.itemId}]。

### [I-05] 郵件附件已領取或信件不存在
- **檔案位置**: `src/server/routes/gameData.ts#L207`
- **原始文本**: `Mail reward already claimed or mail not found`
> 最終文本: [信箱] 信件不存在或附件已領取。

---

## 第六區：後端 API 認證、防呆與系統提示

### [A-01] 登入角色成功日誌
- **檔案位置**: `src/mobile/components/terminal/auth/LoginModal.tsx#L58`
- **原始文本**: `[系統] 已登入角色【${char.playerName}】。`
> 最終文本: [系統] 已登入角色 ${char.playerName}。

### [A-02] 帳號登入後建立角色引導
- **檔案位置**: `src/mobile/components/terminal/auth/LoginModal.tsx#L124`
- **原始文本**: `[系統] 帳號登入成功，請建立您的角色。`
> 最終文本: [系統] 帳號登入成功，建立角色或選擇角色進入TAGAZE。

### [A-03] 角色建立上限限制 (最多 3 名)
- **檔案位置**: `src/server/routes/character.ts#L34`
- **原始文本**: `單一帳號最多只能建立 3 名角色。`
> 最終文本: [系統] 角色數量已達上限3名。

### [A-04] 無效種族註冊駁回 (AI 專用工具反饋)
- **檔案位置**: `src/server/routes/character.ts#L42-L43`
- **原始文本**: `無效的種族: "${race}"。` / `安迦羅大陸包含 6 大正統種族: human (純血人類)...`
> 最終文本 (純工具性與狀態說明):
```json
{
  "error": "INVALID_RACE",
  "message": "Invalid race: \"${race}\". Allowed races: human, highlander, half_elf, halfling, swamp_kin, beast_kin.",
  "validRaces": ["human", "highlander", "half_elf", "halfling", "swamp_kin", "beast_kin"]
}
```

### [A-05] 無效 API 路由 404 導航 (AI 專用工具反饋)
- **檔案位置**: `src/server/index.ts#L87-L88`
- **原始文本**: `無效的 API 路由: ${request.method} ${request.url}`
> 最終文本 (純工具性與狀態說明):
```json
{
  "statusCode": 404,
  "error": "NOT_FOUND",
  "message": "Route ${request.method} ${request.url} not found.",
  "availableEndpoints": [
    "/api/game/facilities",
    "/api/game/commissions",
    "/api/game/races",
    "/api/game/origins",
    "/api/forum/boards",
    "/api/chat/messages"
  ]
}
```

### [A-06] WebSocket 即時網絡連線成功
- **檔案位置**: `src/server/ws/hub.ts#L37`
- **原始文本**: `連線成功！已接入 TAGAZE 即時文字通訊網絡。`
> 最終文本: [系統] 伺服器連線成功。

---

## 第七區：MCP AI 代理語義引導與工具反饋 (移除全部敘事，僅保留工具與狀態)

### [M-01] MCP 權限不足被拒
- **檔案位置**: `src/server/mcp/executor.ts#L18`
- **原始文本**: `[MCP ERROR] 權限不足：當前角色身分 (${role}) 嚴禁調用 ${name}`
> 最終文本: `[PERMISSION_DENIED] Role "${role}" is not authorized to call tool "${name}".`

### [M-02] 希魯魯救援委託先鋒/支援崗位配額未達
- **檔案位置**: `src/server/mcp/executor.ts#L64`
- **原始文本**: `[PARTY_QUOTA_UNMET] 委託【緊急緊急！希魯魯大救援！】需要至少一名先鋒 (vanguard) 與一名支援 (support)...`
> 最終文本: `[PARTY_QUOTA_UNMET] Commission "${commissionId}" requires at least 1 vanguard and 1 support. Missing: ${missingRoles.join(', ')}.`

### [M-03] 委託出發快照與無鎖通知
- **檔案位置**: `src/server/mcp/executor.ts#L76`
- **原始文本**: `隊伍已出發執行委託【${commissionId}】！出發快照已鎖定，城鎮背包維持完全無鎖，委託在後台獨立模擬推進。`
> 最終文本: `[MISSION_DISPATCHED] Commission "${commissionId}" dispatched. Departure snapshot created. Town inventory lock-free. Background simulation running.`

### [M-04] 主線推進確認回傳
- **檔案位置**: `src/server/mcp/executor.ts#L88`
- **原始文本**: `主線章節 ${actId} 已推進。`
> 最終文本: `[STORY_ADVANCED] Act "${actId}" advanced successfully. Choice index: ${choiceIndex}.`
