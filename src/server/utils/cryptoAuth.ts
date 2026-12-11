/**
 * [STEP9] WebCrypto 密碼雜湊與權杖簽章（取代 node:crypto scrypt＋HMAC）。
 *
 * - 密碼雜湊：PBKDF2-HMAC-SHA256。WebCrypto 沒有 scrypt；依 OWASP
 *   密碼儲存指引（PBKDF2-HMAC-SHA256 建議 600,000 次迭代），
 *   每帳號 16 位元組隨機鹽（crypto.getRandomValues），輸出 32 位元組。
 *   env AUTH_SALT 作為 pepper 混入 PBKDF2 鹽料（伺服器端才知道的
 *   額外鹽料；雜湊外洩也無法直接離線破解）。
 *   儲存格式（自描述，以後調高迭代次數不需改欄位）：
 *   pbkdf2-sha256$600000$<base64url 鹽>$<base64url 雜湊>
 * - 登入權杖：HMAC-SHA256（crypto.subtle.sign／verify，平台端定時
 *   比較），密鑰只讀 env AUTH_SECRET；格式沿用
 *   token.<base64url payload>.<hex 簽章>。
 * - 舊帳號全刪、不做遷移（K 定案）：scrypt 舊雜湊、明文密碼比對、
 *   舊 token_ 格式一律不再驗證；verifyPassword 只接受上述格式，
 *   其餘一律回 false；verifyAuthToken 不接受 token_ 開頭。
 * - 本模組沒有任何寫死密鑰：salt／secret 一律由呼叫端傳入
 *   （Worker 讀 env.AUTH_SALT／env.AUTH_SECRET；legacy Fastify 讀
 *   process.env）；空值直接拋錯，絕不 fallback、絕不補預設值。
 * - 本模組不 import node:crypto、不使用 Buffer（workerd 下無
 *   nodejs_compat 也可跑）。
 */

export const PBKDF2_ITERATIONS = 600_000;
export const PBKDF2_SALT_BYTES = 16;
export const PBKDF2_OUTPUT_BYTES = 32;

const HASH_ALGORITHM = 'pbkdf2-sha256';
const HASH_PREFIX = `${HASH_ALGORITHM}$${PBKDF2_ITERATIONS}$`;

function requireSecret(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
  return value;
}

function bytesToBase64url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const b64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const out: Uint8Array<ArrayBuffer> = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  if (hex.length % 2 !== 0) throw new Error('invalid hex');
  const out: Uint8Array<ArrayBuffer> = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    const v = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(v)) throw new Error('invalid hex');
    out[i] = v;
  }
  return out;
}

/** 定時比較（避免以回應時間洩漏比對位置）。 */
function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function derivePasswordHash(
  password: string,
  pepper: string,
  userSalt: Uint8Array
): Promise<Uint8Array> {
  const pepperBytes = new TextEncoder().encode(pepper);
  const salt = new Uint8Array(pepperBytes.length + userSalt.length);
  salt.set(pepperBytes, 0);
  salt.set(userSalt, pepperBytes.length);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    PBKDF2_OUTPUT_BYTES * 8
  );
  return new Uint8Array(bits);
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const pepper = requireSecret(salt, 'AUTH_SALT');
  const userSalt = crypto.getRandomValues(new Uint8Array(PBKDF2_SALT_BYTES));
  const derived = await derivePasswordHash(password, pepper, userSalt);
  return `${HASH_PREFIX}${bytesToBase64url(userSalt)}$${bytesToBase64url(derived)}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
  salt: string
): Promise<boolean> {
  const pepper = requireSecret(salt, 'AUTH_SALT');
  if (!storedHash.startsWith(HASH_PREFIX)) {
    // 非新格式一律拒絕：明文密碼、scrypt 舊雜湊（64 hex）皆不再驗證。
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 4) return false;
  try {
    const userSalt = base64urlToBytes(parts[2]);
    const expected = base64urlToBytes(parts[3]);
    const computed = await derivePasswordHash(password, pepper, userSalt);
    return timingSafeEqualBytes(computed, expected);
  } catch {
    return false;
  }
}

export async function generateAuthToken(userId: string, secret: string): Promise<string> {
  const key = await importHmacKey(requireSecret(secret, 'AUTH_SECRET'));
  const payload = `${userId}:${Date.now()}`;
  const payloadBytes = new TextEncoder().encode(payload);
  // TextEncoder 產生的 view 一律由 ArrayBuffer 支援；此處轉型只為
  // 滿足本專案 TS lib 對 BufferSource 的型別要求。
  const sig = await crypto.subtle.sign('HMAC', key, payloadBytes.buffer as ArrayBuffer);
  return `token.${bytesToBase64url(new TextEncoder().encode(payload))}.${bytesToHex(new Uint8Array(sig))}`;
}

export async function verifyAuthToken(
  token: string,
  secret: string
): Promise<{ userId: string } | null> {
  if (!token) return null;
  // 舊 token_ 格式已刪除：不含 '.' 分隔的 token 一律無效。
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'token') return null;
  // 密鑰檢查放在 try 外：設定缺失要大聲拋錯，不可被格式錯誤的
  // null 回傳吞掉（否則部署漏設 secret 會靜默拒絕全部登入）。
  const key = await importHmacKey(requireSecret(secret, 'AUTH_SECRET'));
  try {
    const payloadBytes = base64urlToBytes(parts[1]);
    const payloadStr = new TextDecoder().decode(payloadBytes);
    const [userId] = payloadStr.split(':');
    if (!userId) return null;
    const sig = hexToBytes(parts[2]);
    const valid = await crypto.subtle.verify('HMAC', key, sig, payloadBytes);
    return valid ? { userId } : null;
  } catch {
    return null;
  }
}
