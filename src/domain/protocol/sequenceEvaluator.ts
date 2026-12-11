export interface SequenceEvaluationResult {
  readonly isStale: boolean;
  readonly nextSeq: number;
}

export function evaluateResponseSequence(
  latestSeq: number,
  responseReqSeq: number
): SequenceEvaluationResult {
  if (responseReqSeq <= latestSeq) {
    return { isStale: true, nextSeq: latestSeq };
  }
  return { isStale: false, nextSeq: responseReqSeq };
}
