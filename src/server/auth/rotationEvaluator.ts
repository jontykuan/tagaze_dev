export type RotationDecision = 'VALID_FIRST_USE' | 'GRACE_REUSE' | 'REPLAY_ATTACK';

export function evaluateTokenRotation(
  rotatedAt: number | null | undefined,
  now: number = Date.now(),
  gracePeriodMs: number = 15000
): RotationDecision {
  if (!rotatedAt) {
    return 'VALID_FIRST_USE';
  }
  return now - rotatedAt <= gracePeriodMs ? 'GRACE_REUSE' : 'REPLAY_ATTACK';
}
