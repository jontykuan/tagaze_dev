import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  generateAuthToken,
  verifyAuthToken,
  PBKDF2_ITERATIONS
} from './cryptoAuth';

// [STEP9] 測試專用值（只在測試行程內使用，絕不進生產程式碼）。
const TEST_SALT = 'tagaze-test-salt';
const TEST_SECRET = 'tagaze-test-secret';

describe('cryptoAuth (Step 9, WebCrypto)', () => {
  it('should hash with PBKDF2-SHA256 100,000 iterations (Workers WebCrypto max) and verify the same password', async () => {
    expect(PBKDF2_ITERATIONS).toBe(100_000);
    const hash = await hashPassword('pw123456', TEST_SALT);
    expect(hash).toMatch(/^pbkdf2-sha256\$100000\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/);
    expect(await verifyPassword('pw123456', hash, TEST_SALT)).toBe(true);
    expect(await verifyPassword('wrong-password', hash, TEST_SALT)).toBe(false);
  });

  it('should use a random per-user salt (same password hashes differently)', async () => {
    const a = await hashPassword('same-password', TEST_SALT);
    const b = await hashPassword('same-password', TEST_SALT);
    expect(a).not.toBe(b);
    expect(await verifyPassword('same-password', a, TEST_SALT)).toBe(true);
    expect(await verifyPassword('same-password', b, TEST_SALT)).toBe(true);
  });

  it('should reject a plaintext stored password (deleted compatibility branch)', async () => {
    // 舊 verifyPassword 在 storedHash === password 時直接回 true；已刪除。
    expect(await verifyPassword('tagaze2026', 'tagaze2026', TEST_SALT)).toBe(false);
  });

  it('should reject a scrypt-era 64-hex stored hash (no migration)', async () => {
    const scryptHex = 'a'.repeat(64);
    expect(await verifyPassword('pw123456', scryptHex, TEST_SALT)).toBe(false);
  });

  it('should reject an empty or malformed stored hash', async () => {
    expect(await verifyPassword('pw123456', '', TEST_SALT)).toBe(false);
    expect(await verifyPassword('pw123456', 'pbkdf2-sha256$100000$bad', TEST_SALT)).toBe(false);
  });

  it('should throw when salt or secret is missing (no fallback)', async () => {
    await expect(hashPassword('pw', '')).rejects.toThrow('AUTH_SALT is not configured');
    await expect(verifyPassword('pw', 'x', '')).rejects.toThrow('AUTH_SALT is not configured');
    await expect(generateAuthToken('u1', '')).rejects.toThrow('AUTH_SECRET is not configured');
    // 缺密鑰時，格式合法的 token 應拋錯（而非回 null）；格式錯誤的
    // token 則一律回 null（見上一測，與密鑰無關）。
    const goodToken = await generateAuthToken('u1', TEST_SECRET);
    await expect(verifyAuthToken(goodToken, '')).rejects.toThrow('AUTH_SECRET is not configured');
  });

  it('should sign and verify an owner token, and reject tampering', async () => {
    const token = await generateAuthToken('user_1', TEST_SECRET);
    expect(token).toMatch(/^token\.[A-Za-z0-9_-]+\.[0-9a-f]{64}$/);
    expect(await verifyAuthToken(token, TEST_SECRET)).toEqual({ userId: 'user_1' });
    // 竄改 payload：簽章對不上。
    const tampered = token.slice(0, -1) + (token.endsWith('0') ? '1' : '0');
    expect(await verifyAuthToken(tampered, TEST_SECRET)).toBeNull();
    // 錯的密鑰簽的 token 驗不過。
    const otherKey = await generateAuthToken('user_1', 'different-secret');
    expect(await verifyAuthToken(otherKey, TEST_SECRET)).toBeNull();
  });

  it('should reject the legacy token_ format (deleted compatibility branch)', async () => {
    expect(await verifyAuthToken('token_user_1_abcdef', TEST_SECRET)).toBeNull();
    expect(await verifyAuthToken('token_legacy_user', TEST_SECRET)).toBeNull();
    expect(await verifyAuthToken('', TEST_SECRET)).toBeNull();
    expect(await verifyAuthToken('not-a-token', TEST_SECRET)).toBeNull();
  });
});
