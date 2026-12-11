export interface BlankToken {
  id: string;
  underlyingKind: 'hostile' | 'resource' | 'environment';
  isPursuing?: boolean;
  persistAcrossPhases?: boolean;
}

export class BlankTransitionFilter {
  public static filterOnTransition(blanks: BlankToken[]): BlankToken[] {
    return blanks.filter(b => {
      if (b.underlyingKind === 'hostile') return !!b.isPursuing;
      if (b.underlyingKind === 'environment') return !!b.persistAcrossPhases;
      return false; // resources purged
    });
  }
}
