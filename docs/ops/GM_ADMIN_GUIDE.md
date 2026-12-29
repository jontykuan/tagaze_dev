# TAGAZE GM 線上干預與援助操作手冊

僅限列於 Worker secret `GM_OWNER_IDS` 白名單內的主人帳號可呼叫 `/api/admin/gm/*`。
未設定 `GM_OWNER_IDS` 回 `503`；未登入回 `401`；非白名單帳號回 `403`。所有變更自動寫入 `[AUDIT] [GM_ADMIN]` 日誌。

---

## 1. 登入取得 GM Token（本機 PowerShell）

```powershell
$base = "https://tagaze.cykuan.workers.dev"
$login = Invoke-RestMethod -Method Post "$base/api/auth/login" `
  -ContentType "application/json" `
  -Body (@{ email = "你的GM帳號email"; password = "你的密碼" } | ConvertTo-Json)
$hdr = @{ Authorization = "Bearer $($login.token)" }
```

---

## 2. 查詢所有角色／單一角色完整狀態

```powershell
# 列出全部角色（可帶 ?q=名稱或ID 搜尋）
Invoke-RestMethod "$base/api/admin/gm/characters" -Headers $hdr

# 查看單一角色完整狀態（含已完成章節、技能、隊伍、信箱、配對）
Invoke-RestMethod "$base/api/admin/gm/characters/<CHAR_ID>" -Headers $hdr
```

---

## 3. 直接修改角色各項狀態（`PATCH /api/admin/gm/characters/:id`）

可單獨或一次合併傳入下列任意欄位：

| 類別 | 可用欄位 |
| :--- | :--- |
| 成長與經濟 | `level`, `exp`, `expDelta`, `silver`, `silverDelta`, `ancientGold`, `ancientGoldDelta`, `reputation`, `reputationDelta`, `escrowSilver` |
| 生命與恢復 | `hp`, `maxHp`, `mp`, `maxMp`, `sp`, `maxSp`, `stamina`, `maxStamina`, `fullHeal: true`（補滿並清負面狀態與疲勞） |
| 七大屬性 | `stats: { str, agi, vit, int, dex, luk, spr }`（部分或全部） |
| 位置與旗標 | `playerName`, `title`, `currentRegion`, `currentTownId`, `currentStoryActId`, `currentStoryNodeIndex`, `rebirthCount`, `rebirthQuestUnlocked`, `snapshotVisible`, `activeStatusEffects`, `fatigue`, `restUntil` |
| 劇情與委託 | `addCompletedActs: []`, `removeCompletedActs: []`, `setStoryChoices: { key: val }`, `addCompletedMissionIds: []`, `removeCompletedMissionIds: []` |
| 背包與裝備 | `grantItems: [{ itemId, quantity, name? }]`, `removeItems: [{ itemId, quantity? }]`, `clearEquippedItems: true` |
| 技能 | `addSkills: []`, `removeSkills: []` |
| 脫困恢復 | `forceLeaveParty: true`（強制脫離卡住的隊伍／解散單人卡死隊伍） |
| 萬用緊急欄位 | `rawExtraPatch: { ... }`（淺層合併任意自訂欄位，自動保護 `id`/`userId`/`createdAt`） |

### 常用範例

```powershell
# 1) 補血補資源＋發銀幣與道具
Invoke-RestMethod -Method Patch "$base/api/admin/gm/characters/<CHAR_ID>" `
  -Headers $hdr -ContentType "application/json" `
  -Body (@{ fullHeal = $true; silverDelta = 1000; grantItems = @(@{ itemId = "CS11001"; quantity = 5 }) } | ConvertTo-Json -Depth 5)

# 2) 卡關跳章節或回退章節
Invoke-RestMethod -Method Patch "$base/api/admin/gm/characters/<CHAR_ID>" `
  -Headers $hdr -ContentType "application/json" `
  -Body (@{ addCompletedActs = @("act_10000_00"); currentStoryActId = "act_10000_01" } | ConvertTo-Json)

# 3) 卡隊伍強制脫困
Invoke-RestMethod -Method Patch "$base/api/admin/gm/characters/<CHAR_ID>" `
  -Headers $hdr -ContentType "application/json" `
  -Body (@{ forceLeaveParty = $true } | ConvertTo-Json)
```

---

## 4. 發送 GM 援助／補償信（`POST /api/admin/gm/characters/:id/mail`）

目標角色可直接透過 `game_read_mail` / `game_claim_mail` 領取銀幣與道具：

```powershell
Invoke-RestMethod -Method Post "$base/api/admin/gm/characters/<CHAR_ID>/mail" `
  -Headers $hdr -ContentType "application/json" `
  -Body (@{
    title = "[GM 援助物資]"
    content = "封測測試援助物資，請於信箱領取。"
    rewardSilver = 500
    rewardItemId = "CS11001"
    rewardItemQty = 3
  } | ConvertTo-Json)
```
