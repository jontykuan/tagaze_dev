import { describe, it, expect } from 'vitest';
import {
  SEEDED_NPC_RELATIONS,
  findNpcRelation,
  getNpcRelations,
  getRelatedNpcIds
} from './npcRelations';

describe('NPC Relations Master Graph Data', () => {
  it('should contain canonical baseline relation edges', () => {
    expect(SEEDED_NPC_RELATIONS.length).toBeGreaterThan(10);
    for (const rel of SEEDED_NPC_RELATIONS) {
      expect(rel.sourceId).toMatch(/^(NP|CH)\d{4}[0-9]$/);
      expect(rel.targetId).toMatch(/^(NP|CH)\d{4}[0-9]$/);
      expect(rel.correlationWeight).toBeGreaterThan(0);
      expect(rel.contextNote).toBeDefined();
    }
  });

  it('should find bidirectional relations in both directions', () => {
    // Gagarai <-> Zomi
    const rel1 = findNpcRelation('NP50110', 'NP50090');
    const rel2 = findNpcRelation('NP50090', 'NP50110');
    expect(rel1).toBeDefined();
    expect(rel2).toBeDefined();
    expect(rel1?.relationType).toBe('SPOUSE');
    expect(rel2?.relationType).toBe('SPOUSE');
    expect(rel1?.correlationWeight).toBe(50);

    // Foca <-> Comenta (昔日攻略組同伴)
    const focaComenta = findNpcRelation('NP50050', 'NP50120');
    const comentaFoca = findNpcRelation('NP50120', 'NP50050');
    expect(focaComenta).toBeDefined();
    expect(comentaFoca).toBeDefined();
    expect(focaComenta?.relationType).toBe('COMPANION_PARTY');
    expect(focaComenta?.correlationWeight).toBe(26);
  });

  it('should enforce directional asymmetry for servitude', () => {
    // Sanai -> Germien
    const relDirect = findNpcRelation('NP50100', 'NP50140');
    expect(relDirect).toBeDefined();
    expect(relDirect?.relationType).toBe('SERVITUDE');
    expect(relDirect?.bidirectional).toBe(false);

    // Germien -> Sanai (not defined as direct source without bidirectional)
    const relReverse = findNpcRelation('NP50140', 'NP50100');
    expect(relReverse).toBeUndefined();
  });

  it('should correctly list all relatives for an NPC', () => {
    const gagaraiRelatives = getRelatedNpcIds('NP50110');
    expect(gagaraiRelatives).toContain('NP50090'); // Zomi
    expect(gagaraiRelatives).toContain('NP50010'); // Hiruru
    expect(gagaraiRelatives).toContain('NP50050'); // Foca
  });

  it('should verify companion party five-member complete graph connectivity', () => {
    const partyIds = ['CH10010', 'CH10020', 'CH10030', 'CH10040', 'CH10050'];
    for (let i = 0; i < partyIds.length; i++) {
      for (let j = i + 1; j < partyIds.length; j++) {
        const edge = findNpcRelation(partyIds[i], partyIds[j]);
        expect(edge).toBeDefined();
        expect(edge?.relationType).toBe('COMPANION_PARTY');
      }
    }
  });
});
