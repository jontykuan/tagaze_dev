import { describe, it, expect } from 'vitest';
import { CANONICAL_INCIDENTS, SEEDED_INCIDENTS } from './incidents';

describe('Canonical Incidents Master Seeds Integrity & Spectrum Test', () => {
  it('should seed 32 canonical incidents with unique INxxxxx IDs', () => {
    expect(CANONICAL_INCIDENTS.length).toBe(32);

    const ids = new Set<string>();
    for (const inc of CANONICAL_INCIDENTS) {
      expect(inc.canonicalId).toMatch(/^IN\d{5}$/);
      expect(ids.has(inc.canonicalId!)).toBe(false);
      ids.add(inc.canonicalId!);
    }
  });

  it('every incident must strictly provide 2 choices (AGGRESSIVE and CAUTIOUS)', () => {
    for (const inc of CANONICAL_INCIDENTS) {
      expect(inc.choices.length).toBe(2);
      const stances = inc.choices.map(c => c.stance);
      expect(stances).toContain('AGGRESSIVE');
      expect(stances).toContain('CAUTIOUS');
    }
  });

  it('deceptive traps must have higher trueTier than displayTier and contain clueLogText', () => {
    const deceptiveIncidents = CANONICAL_INCIDENTS.filter(i => i.isDeceptiveTrap);
    expect(deceptiveIncidents.length).toBeGreaterThanOrEqual(3);

    for (const inc of deceptiveIncidents) {
      expect(inc.clueLogText).toBeDefined();
      expect(inc.clueLogText!.length).toBeGreaterThan(10);
      expect(inc.displayTier).toBe('beast');
      expect(inc.trueTier).toBe('dragon');
    }
  });

  it('special variants must correctly declare helper, competitor, or protected tokens', () => {
    const helperIncidents = CANONICAL_INCIDENTS.filter(i =>
      i.choices.some(c => c.replacementPhases?.some(p => p.tokens?.helperTokens && p.tokens.helperTokens.length > 0))
    );
    expect(helperIncidents.length).toBeGreaterThanOrEqual(3);

    const competitorIncidents = CANONICAL_INCIDENTS.filter(i =>
      i.choices.some(c => c.replacementPhases?.some(p => p.tokens?.competitorTokens && p.tokens.competitorTokens.length > 0))
    );
    expect(competitorIncidents.length).toBeGreaterThanOrEqual(1);

    const rescueIncidents = CANONICAL_INCIDENTS.filter(i => i.archetype === 'RESCUE');
    expect(rescueIncidents.length).toBeGreaterThanOrEqual(3);
    for (const inc of rescueIncidents) {
      const hasProtected = inc.choices.some(c =>
        c.replacementPhases?.some(p => p.tokens?.protectedEntity !== undefined)
      );
      expect(hasProtected).toBe(true);
    }
  });

  it('strict zero emoji compliance across all titles, descriptions, and choices', () => {
    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
    for (const inc of SEEDED_INCIDENTS) {
      expect(emojiRegex.test(inc.title)).toBe(false);
      expect(emojiRegex.test(inc.description)).toBe(false);
      if (inc.clueLogText) {
        expect(emojiRegex.test(inc.clueLogText)).toBe(false);
      }
      for (const choice of inc.choices) {
        expect(emojiRegex.test(choice.title)).toBe(false);
        expect(emojiRegex.test(choice.description)).toBe(false);
      }
    }
  });
});
