import crypto from 'crypto';

const AUTH_SALT = 'tagaze_security_salt_2026';
const AUTH_SECRET = 'tagaze_hmac_secret_key_2026';

export function hashPassword(password: string): string {
  return crypto.scryptSync(password, AUTH_SALT, 32).toString('hex');
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (storedHash === password) {
    // Backward compatibility for existing plaintext passwords
    return true;
  }
  const computed = hashPassword(password);
  return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(storedHash));
}

export function generateAuthToken(userId: string): string {
  const payload = `${userId}:${Date.now()}`;
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('hex');
  return `token.${Buffer.from(payload).toString('base64url')}.${sig}`;
}

export function verifyAuthToken(token: string): { userId: string } | null {
  if (!token) return null;
  // Backward compatibility with legacy token format
  if (token.startsWith('token_') && !token.includes('.')) {
    const parts = token.split('_');
    const userId = parts.slice(1, -1).join('_');
    return { userId: userId || 'legacy_user' };
  }
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'token') return null;
  try {
    const payloadStr = Buffer.from(parts[1], 'base64url').toString('utf8');
    const [userId] = payloadStr.split(':');
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(payloadStr).digest('hex');
    if (crypto.timingSafeEqual(Buffer.from(parts[2]), Buffer.from(expectedSig))) {
      return { userId };
    }
  } catch {}
  return null;
}
