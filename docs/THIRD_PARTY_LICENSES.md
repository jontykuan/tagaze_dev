# TAGAZE 第三方開源套件與商用授權合規清冊 (Third-Party Open Source Compliance Ledger)

本文件記錄《TAGAZE》專案所引用的所有外部開源套件、授權條款 (License) 以及在商用開發時的合規性說明。

---

## 1. 授權條款總覽 (License Summary)

全專案所引用的外部核心依賴均採用**高商用友善度條款 (Permissive Licenses: MIT / Apache 2.0)**，無任何傳染型 GPL/AGPL 授權，適合商業遊戲發行與封閉原始碼分發。

| 套件名稱 (Package) | 當前版本 | 授權類型 (License) | 用途與範疇 | 商用友善度 |
| :--- | :--- | :--- | :--- | :--- |
| 
eact | 19.2.3 | **MIT** | 前端 UI 元件渲染核心 | 允許商用 |
| 
eact-dom | 19.2.3 | **MIT** | Web DOM 渲染配接層 | 允許商用 |
| 
eact-native | ^0.86.2 | **MIT** | 跨平台行動端核心 | 允許商用 |
| 
eact-native-web | ^0.21.2 | **MIT** | Web 端終端機介面轉譯 | 允許商用 |
| expo | ^57.0.12 | **MIT** | 跨平台執行環境與建置管線 | 允許商用 |
| @expo/metro-runtime | ^57.0.9 | **MIT** | Metro 打包運行時 | 允許商用 |
| expo-status-bar | ^57.0.1 | **MIT** | 系統狀態列控制 | 允許商用 |
| astify | ^5.11.3 | **MIT** | 高效能伺服端 HTTP API | 允許商用 |
| @fastify/websocket | ^11.3.0 | **MIT** | 伺服端 WebSocket 支援 | 允許商用 |
| ws | ^8.21.3 | **MIT** | 底層 WebSocket 雙向通訊 | 允許商用 |
| @prisma/client | ^6.19.3 | **Apache 2.0** | 伺服端資料庫 ORM 客戶端 | 允許商用 |
| @clerk/expo | ^4.2.5 | **MIT** | 跨平台身分認證 (選用) | 允許商用 |
| @clerk/clerk-expo | ^2.20.0 | **MIT** | 身分認證輔助 (選用) | 允許商用 |
| itest (dev) | ^2.1.4 | **MIT** | 單元測試與多 Bot 模擬套件 | 僅開發期 |
| 	sx (dev) | ^4.19.2 | **MIT** | TypeScript 即時執行環境 | 僅開發期 |
| 	ypescript (dev) | ~6.0.3 | **Apache 2.0** | 靜態型別編譯器 | 僅開發期 |

---

## 2. 自研引擎核心 (In-House Engine Components)

以下模組為本專案 100% 自行研發之核心技術資產，無任何外部第三方版權依賴：

1. **文字冒險與事件黑板引擎 (Event-Driven Narrative Engine)**：
   - 包含聲明式章節節點 (MasterQuestAct, MasterDialogueNode)、10 大原子化條件鎖求值器 (evaluateEventLock)。
2. **數值與 14 衍生屬性演算系統 (TAGAZE Stat Core)**：
   - 7 基礎屬性、14 衍生值、AGI 行動條 (Action Gauge) 與超速懲罰演算。
3. **8-Tick 非同步組隊地下城與戰術投票引擎 (Async Party & Gambit Engine)**：
   - 多 Bot 自動化戰術分配、象徵標記池 (Symbolic Token) 結算、非同步投票仲裁。
4. **純文字終端機 UI 框架 (Retro Terminal Viewport)**：
   - 雙視窗分割佈局、ANSI/ASCII 配色與格式化管線。
5. **雙模資料倉儲層 (Dual-Mode Data Repository)**：
   - 離線 LocalStorage 免安裝模式與線上 Prisma PostgreSQL 雙模切換。

---

## 3. 商用發行注意事項 (Commercial Deployment Guidelines)

1. **保留第三方版權聲明 (Notice Retention)**：
   - 依據 MIT 與 Apache 2.0 條款，在正式商用發布的應用程式「關於/法規資訊」頁面或安裝包內附帶一份 THIRD_PARTY_LICENSES.md 即可完全滿足合規要求。
2. **自研代碼所有權**：
   - 所有在 src/domain/、src/mobile/、src/server/ 中的原創遊戲設計、數值公式、故事腳本與代碼架構，均屬於專案獨立智慧財產權。
