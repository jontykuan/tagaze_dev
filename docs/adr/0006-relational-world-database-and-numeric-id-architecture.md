# 6. 關聯式階層世界資料庫與純整數 ID 系統規範 (Relational World Database & Integer IDs)

Date: 2026-08-24

## Status

Accepted

## Context

先前世界設施與 NPC 資料以扁平物件儲存，並使用文字字串（如 'foca', 'blacksmith'）作為識別碼。
隨著遊戲規模擴大，字串主鍵引發了拼寫錯誤（Typo）、字串比對效能浪費、無法動態支援 NPC 跨城鎮移動、以及資料模型難以規模化擴展等瓶頸。

## Decision

1. **倒置原型-實例階層 (Prototype-Instance Hierarchy)**：
   - **設施類型範本表 (acility_types: 100~999)**：定義設施標準功能（醫護所、酒館、鍛造鋪、訓練場、道具店、裝備店等）。
   - **城鎮聚落主表 (	owns: 1000~99999)**：定義城鎮與氏族聚落。
   - **城鎮-設施實例表 (	own_facilities)**：將設施範本掛載至城鎮，建立獨立實體。
   - **NPC 主資料庫 (
pcs: 5000~9999)**：獨立模組化資料頁，定義角色屬性、對話狀態表、服務目錄。
   - **動態派駐關係 (
pc_spawns)**：透過條件（章節/進度）將 NPC 動態派駐於特定城鎮設施，無縫支援跨地移動與分身控制。

2. **純整數強型別常數 (Type-Safe Integer Enums)**：
   - 全專案所有事件鎖、資料庫參照、UI 判定全面使用純整數 ID，並於 src/domain/world/constants.ts 導出強型別常數。

## Consequences

- 徹底根除任何字母大小寫與拼寫分歧。
- 100% 符合關聯式資料庫 (PostgreSQL/Prisma) 正規化標準。
- 具備百座城鎮、千位 NPC 的無限擴充彈性。
