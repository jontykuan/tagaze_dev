const BASE36 = '0123456789abcdefghijklmnopqrstuvwxyz';

export function generateCharacterPublicId(userId: string, createdAt: number | string): string {
  const seed = `${userId}:${createdAt}`;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  let n = Math.abs(h) % 2176782336, s = '';
  for (let i = 0; i < 6; i++) { s = BASE36[n % 36] + s; n = Math.floor(n / 36); }
  return s;
}

export function isNicknameAvailable(name: string, activeNicknames: string[]): boolean {
  return Boolean(name && name.trim() && !activeNicknames.includes(name.trim()));
}
