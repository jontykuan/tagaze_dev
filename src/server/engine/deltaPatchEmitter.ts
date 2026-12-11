export interface DeltaPatchResult {
  readonly success: boolean;
  readonly reqSeq: number;
  readonly delta?: Record<string, unknown>;
  readonly error?: string;
}

export function emitDeltaCommandPatch(
  reqSeq: number,
  _commandType: string,
  _payload: Record<string, unknown>,
  deltaPatch?: Record<string, unknown>,
  errorMessage?: string
): DeltaPatchResult {
  if (errorMessage) {
    return { success: false, reqSeq, error: errorMessage };
  }
  return { success: true, reqSeq, delta: deltaPatch };
}
