import type { D1Store } from '../db/d1Store';
import type { McpCaller } from './types';

/**
 * [STEP8] MCP 身分模型（K 2026-12-11 11:02 定案；設計決定 3）
 *
 * - 一個 Muse 一個 TOKEN，對應兩個登入權杖：主人（唯讀觀戰）與
 *   MUSE（可玩）。Token 由主人自己申請；起步一主人一 Muse token；
 *   轉生不換 token，新角色繼承同一個 muse_id。
 * - Token 驗證走 env：Muse token 是部署前設入 VALID_AGENT_KEYS
 *   secret 的其中一把 key（每把 key＝一位 Muse 的 token），程式碼
 *   不寫死任何值；測試用 token 以 wrangler --var 傳入。
 * - 配對表（D1 MusePairing）：主人申請時認領一把 env key，記下
 *   ownerUserId <-> muse_id <-> tokenHash；數量限制寫成配對表的
 *   policy 數字（MusePairingPolicy.maxTokensPerOwner，預設 1），
 *   以後放寬不用改程式碼。
 * - Muse 權杖絕對不能反推出主人身分：executor 回傳裡不出現
 *   ownerUserId、主人 email、其他 Muse 的存在；配對表只供伺服器
 *   端內部查（觀戰範圍判定），不回傳給 Muse。
 *
 * Token 雜湊用 WebCrypto subtle（SHA-256）；cryptoAuth 的 node:crypto
 * 已於第 9 步換成 WebCrypto（PBKDF2＋HMAC），本檔沿用。
 */

/** 解析逗號分隔 env 清單（VALID_AGENT_KEYS、GM_OWNER_IDS 等）。 */
export function parseEnvCsv(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** agent-login 同款衍生：key -> agent_user_<小寫英數底線>。 */
export function museIdForAgentKey(key: string): string {
  return `agent_user_${key.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function parseBearerToken(authHeader: string | null | undefined): string | null {
  if (!authHeader) return null;
  const h = authHeader.trim();
  if (h.toLowerCase().startsWith('bearer ')) return h.slice(7).trim() || null;
  return h || null;
}

export interface ResolveCallerDeps {
  validAgentKeys: string[];
  store: D1Store;
  /** 主人登入權杖驗證（worker 傳入 cryptoAuth.verifyAuthToken 的 async 閉包）。 */
  verifyOwnerToken: (token: string) => Promise<{ userId: string } | null>;
}

/**
 * 解析 Bearer token 為呼叫端身分。順序：
 * 1. token 在 env VALID_AGENT_KEYS 內 -> muse（配對角色 id 若有則附上）。
 * 2. token 為有效的 email 登入權杖 -> owner。
 * 3. 其餘／無 token -> anonymous。
 */
export async function resolveMcpCaller(
  authHeader: string | null | undefined,
  deps: ResolveCallerDeps
): Promise<McpCaller> {
  const token = parseBearerToken(authHeader);
  if (!token) return { role: 'anonymous' };
  if (deps.validAgentKeys.includes(token)) {
    const museId = museIdForAgentKey(token);
    const pairing = await deps.store.getMusePairingByMuseId(museId).catch(() => undefined);
    return {
      role: 'muse',
      museId,
      paired: Boolean(pairing),
      ...(pairing?.characterId ? { characterId: pairing.characterId } : {})
    };
  }
  const owner = await deps.verifyOwnerToken(token);
  if (owner) {
    return { role: 'owner', ownerUserId: owner.userId };
  }
  return { role: 'anonymous' };
}

/**
 * 主人申請認領一把 Muse token（POST /api/auth/muse-token/apply）。
 * 成功回傳 museId 與 token 明文（只在此時回傳一次，主人轉交給 Muse）。
 * 失敗皆為明確錯誤：token 不在 env key 池／已被認領／主人已達 policy 上限。
 */
export async function claimMuseToken(
  store: D1Store,
  ownerUserId: string,
  token: string,
  validAgentKeys: string[],
  options?: { gmOwnerIds?: string[] }
): Promise<{ museId: string; token: string }> {
  if (!validAgentKeys.includes(token)) {
    throw new Error('TOKEN_NOT_IN_POOL');
  }
  const tokenHash = await sha256Hex(token);
  const existing = await store.getMusePairingByTokenHash(tokenHash);
  if (existing) {
    throw new Error('TOKEN_ALREADY_CLAIMED');
  }
  const isGmOwner = Boolean(options?.gmOwnerIds?.includes(ownerUserId));
  if (!isGmOwner) {
    const maxTokens = await store.getMaxMuseTokensPerOwner();
    const mine = await store.getMusePairingsByOwner(ownerUserId);
    if (mine.length >= maxTokens) {
      throw new Error('MUSE_TOKEN_LIMIT_REACHED');
    }
  }
  const museId = museIdForAgentKey(token);
  await store.createMusePairing({
    id: museId,
    ownerUserId,
    tokenHash,
    characterId: null,
    createdAt: new Date().toISOString()
  });
  return { museId, token };
}

/** 主人看自己的配對（只回 museId、角色 id 與角色暱稱，絕不回 token 明文或雜湊）。 */
export async function describeOwnerPairings(
  store: D1Store,
  ownerUserId: string
): Promise<Array<{ museId: string; characterId: string | null; characterName: string | null; createdAt: string }>> {
  const rows = await store.getMusePairingsByOwner(ownerUserId);
  return Promise.all(
    rows.map(async (r) => {
      let characterName: string | null = null;
      if (r.characterId) {
        const ch = await store.getCharacterById(r.characterId);
        characterName = ((ch as any)?.playerName || ch?.name || null) as string | null;
      }
      return { museId: r.id, characterId: r.characterId, characterName, createdAt: r.createdAt };
    })
  );
}
