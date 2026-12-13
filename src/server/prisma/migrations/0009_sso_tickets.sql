-- 0009：SsoTicket 改存 D1（取代行程內 Map，支援跨 isolate 兌換與單次原子刪除）。
CREATE TABLE "SsoTicket" (
  "ticket" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "characterId" TEXT NOT NULL,
  "expiresAt" TEXT NOT NULL
);
