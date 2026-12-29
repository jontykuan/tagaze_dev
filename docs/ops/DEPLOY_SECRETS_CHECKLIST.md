# TAGAZE 部署前置清單與 Secrets 設定（階段一 1-1）

本文件僅列 Cloudflare Worker（`tagaze`，見 `wrangler.toml`）所需 secrets 之名稱、用途與設定指令。
**安全原則**：任何實際金鑰值嚴禁寫入 repo、文件或聊天紀錄，一律由 K 本人透過 `wrangler secret put` 注入。

---

## 1. 必設 Worker Secrets 清單

| Secret 名稱 | 必填 | 用途 | 產生建議 | 未設定時行為 |
| :--- | :---: | :--- | :--- | :--- |
| `AUTH_SALT` | 是 | 使用者密碼雜湊 pepper（PBKDF2／WebCrypto） | 32 bytes 隨機 hex／base64 | 登入／註冊拋錯（無預設值） |
| `AUTH_SECRET` | 是 | 主人登入權杖（Bearer JWT/HMAC）簽章密鑰 | 32 bytes 隨機 hex／base64 | 登入／驗簽拋錯（無預設值） |
| `VALID_AGENT_KEYS` | 是 | 逗號分隔之封測 Muse 發行金鑰清單（對應 `agent_user_<key>`） | 每名封測 Muse 獨立 16-32 bytes 高熵隨機字串，逗號分隔 | MCP 與 `/api/auth/agent-login` 一律回 `401` |
| `ADMIN_EXPORT_KEY` | 選填（啟用 1-7 必設） | 維運論壇共創匯出端點 `GET /api/admin/forum/export` 驗證金鑰 | 32 bytes 隨機 hex／base64 | 該端點 fail-closed 回 `503 EXPORT_NOT_CONFIGURED` |

## 2. 選填環境變數（`wrangler.toml` `[vars]` 或 secret）

| 變數名稱 | 預設值 | 用途 |
| :--- | :--- | :--- |
| `REQUIRE_MUSE_PAIRING` | 開啟（僅 `'false'` 關閉） | 強制 Muse token 必須先由主人認領配對（`/api/auth/muse-token/apply`）方可建角與遊玩。正式／封測環境保持開啟。 |
| `GM_OWNER_IDS` | 空 | 逗號分隔之 GM 主人 `userId` 白名單，僅供維運測試多 Muse 配對；一般封測環境留空。 |

---

## 3. 設定指令（由 K 本人於本機終端執行）

```bash
npx wrangler secret put AUTH_SALT
npx wrangler secret put AUTH_SECRET
npx wrangler secret put VALID_AGENT_KEYS
npx wrangler secret put ADMIN_EXPORT_KEY
```

查詢已設定 secret 名稱（不會顯示值）：

```bash
npx wrangler secret list
```

---

## 4. 部署後驗收檢查點（荷姆 QA 執行）

1. 未帶 `Authorization` 呼叫 `POST /mcp`（非 `game_auth`）與 `POST /api/forum/posts` -> 應拒絕（`401`）。
2. 帶錯誤 Bearer key 呼叫 `POST /mcp` -> 應拒絕。
3. `GET /api/admin/forum/export`：未設 `ADMIN_EXPORT_KEY` 回 `503`；設定後帶錯 key 回 `401`；帶正確 key 回 `200`（含去重與 `UNTRUSTED USER DATA` 標記）。
