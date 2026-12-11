# TAGAZE (塔迦澤) 全站綜合開發規劃主文件 (Master Development Plan)

> **版本狀態**：`v0.0.2` (分支 `feat/fullstack-engine`)  
> **專案類型**：慢節奏異步社交 RPG 引擎 (Slow-Paced Asynchronous Social RPG Engine)  
> **架構目標**：以 `src/domain/` (純 TypeScript 單一真實來源) 為核心，搭配 `src/server/` (Node.js + Fastify + WebSocket 後端服務) 與 `src/mobile/` (Expo React Native 手機與 Web 端視圖)。

---

##  Clerk 第三方身份驗證整合評估 (Clerk Authentication Integration)

經評估，**Clerk** 是極度適合 TAGAZE 的企業級資安驗證平台：

1. **零密碼保管風險**：由 Clerk 完全接管密碼 Hash、雙因子認證 (2FA) 與 SOC2 資安合規，本機與雲端數據庫**不需儲存任何使用者明文密碼**。
2. **原生支援遊客與 Google / Apple 一鍵綁定**：
   - 支持 Anonymous Users (遊客免註冊登入)。
   - 原生支援 Google OAuth 與 Sign in with Apple（符合 App Store Guidelines 4.8 條款）。
3. **前後端 SDK 對接**：
   - 後端：安裝 `@clerk/fastify`，於 Fastify 路由中使用 `getAuth(req)` 驗證 JWT Session。
   - 前端：安裝 `@clerk/clerk-expo`，以 `<ClerkProvider>` 包裹 Expo App 實現一鍵登入與遊客升級。

---

##  本機端完整測試流程指南 (Local Testing Guide)

在開發分支 `feat/fullstack-engine` 上，可透過以下步驟進行「登入、訪客、介面、主線、組隊」五大模組的本機端測試：

### 步驟 1：啟動本機 Docker 數據庫 (PostgreSQL)
```bash
docker-compose up -d
```
*說明：啟動本地 5432 Port 的 PostgreSQL 數據庫。*

### 步驟 2：啟動 Fastify 後端服務器 (Server)
```bash
npm run dev:server
```
*說明：啟動運行於 `http://localhost:3000` 的遊戲後端服務。*

### 步驟 3：啟動全功能 UI 視圖與單元測試
```bash
# 執行 73 項單元測試 (含後端 API 與主線 Act 0~9 劇本測試)
npm test

# 啟動展示展示視圖
npm run demo
```

---

## ️ Prisma 數據庫 Schema 與安全稽核架構 (Database & Audit Schema)

為確保角色資料完整性、商業化金流與安全性 (6 個月訊息與登入 IP 稽核)，後端數據庫模組劃分為 6 大領域 Model：

```prisma
// 1. 帳號與安全稽核 (Security & Audit)
model User {
  id            String          @id @default(uuid())
  clerkUserId   String?         @unique // Clerk 第三方帳號識別碼
  deviceUuid    String?         @unique // 遊客裝置識別碼
  email         String?         @unique
  googleId      String?         @unique
  appleId       String?         @unique
  createdAt     DateTime        @default(now())
  character     Character?
  loginLogs     LoginAuditLog[]
  paymentLogs   PaymentLedger[]
}

model LoginAuditLog {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  ipAddress String
  deviceInfo String
  loginAt   DateTime @default(now())
}

model PaymentLedger {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  type        String   // GOLD_PURCHASE, SKIN_BUY, SILVER_CONVERT
  amountGold  Int
  amountSilver Int
  createdAt   DateTime @default(now())
}

// 2. 角色與核心能力 (Character & Capabilities)
model Character {
  id             String           @id @default(uuid())
  userId         String           @unique
  user           User             @relation(fields: [userId], references: [id])
  playerName     String
  gender         String
  race           String
  level          Int              @default(1)
  unassignedExp  Int              @default(0)
  silverBalance  Int              @default(0)
  angaraGold     Int              @default(0)  // 古安迦羅金幣 (課金貨幣)
  reputation     Int              @default(0)  // 論壇與公會聲望
  
  // 7 大屬性
  str            Int              @default(5)
  agi            Int              @default(5)
  vit            Int              @default(5)
  int            Int              @default(5)
  dex            Int              @default(5)
  luk            Int              @default(5)
  spr            Int              @default(5)

  items          InventoryItem[]
  skills         CharacterSkill[]
  gambitRules    GambitRule[]
  sentMails      Mail[]           @relation("SentMails")
  receivedMails  Mail[]           @relation("ReceivedMails")
  forumPosts     ForumPost[]
  forumReplies   ForumReply[]
}

// 3. 背包與裝備 (Inventory & Equipment)
model InventoryItem {
  id           String    @id @default(uuid())
  characterId  String
  character    Character @relation(fields: [characterId], references: [id])
  itemId       String
  quantity     Int       @default(1)
  equippedSlot String?   // head, body, mainHand, offHand
}

// 4. 技能與 Gambit 捷徑規則 (Skills & Gambit Shortcuts)
model CharacterSkill {
  id          String    @id @default(uuid())
  characterId String
  character   Character @relation(fields: [characterId], references: [id])
  skillId     String
  level       Int       @default(1)
}

model GambitRule {
  id          String    @id @default(uuid())
  characterId String
  character   Character @relation(fields: [characterId], references: [id])
  slotIndex   Int
  condition   String
  action      String
  nestedTrue  String?
  nestedFalse String?
}

// 5. 郵件與交易 (Mailbox & Transactions)
model Mail {
  id          String    @id @default(uuid())
  senderId    String
  sender      Character @relation("SentMails", fields: [senderId], references: [id])
  receiverId  String
  receiver    Character @relation("ReceivedMails", fields: [receiverId], references: [id])
  title       String
  content     String
  silverAmount Int      @default(0)
  isClaimed   Boolean   @default(false)
  sentAt      DateTime  @default(now())
}

// 6. 地下論壇、競標與聊天室紀錄 (Forum & Chat Audits)
model ForumPost {
  id               String       @id @default(uuid())
  authorId         String
  author           Character    @relation(fields: [authorId], references: [id])
  mainBoard        String       // 主線劇情, 區域行動, 攻略組
  subBoard         String       // 置頂, 重要訊息, 拍賣競標, 組隊招募
  title            String
  content          String
  postType         String       // GENERAL, AUCTION, RECRUIT, POLL
  reputationMin    Int          @default(0)
  reputationBounty Int          @default(0)
  isLocked         Boolean      @default(false)
  createdAt        DateTime     @default(now())
  replies          ForumReply[]
}

model ForumReply {
  id          String    @id @default(uuid())
  postId      String
  post        ForumPost @relation(fields: [postId], references: [id])
  authorId    String
  author      Character @relation(fields: [authorId], references: [id])
  content     String
  bidAmount   Int?      // 競標金出價
  escrowLocked Boolean  @default(false) // 銀幣預扣鎖倉標記
  createdAt   DateTime  @default(now())
}

model ChatMessage {
  id        String   @id @default(uuid())
  channel   String   // 酒館大廳, 隊伍頻道, 劇情
  senderId  String
  text      String
  sentAt    DateTime @default(now())
}
```
