import { describe, it, expect } from 'vitest';
import { Q00001_PROLOGUE_SUITE } from './Q00001_prologue';
import { validateQuestSuiteSchema } from './types';

describe('Q00001 Prologue Visual Novel Script Suite (Slice 04)', () => {
  it('defines valid unified prologue suite with companion avatar N00102', () => {
    expect(Q00001_PROLOGUE_SUITE.id).toBe('Q00001');
    expect(Q00001_PROLOGUE_SUITE.category).toBe('MAIN');
    expect(validateQuestSuiteSchema(Q00001_PROLOGUE_SUITE)).toBe(true);

    const sceneIds = Q00001_PROLOGUE_SUITE.scenes.map(s => s.id);
    expect(sceneIds).toContain('infirmary_wake');

    const companion = Q00001_PROLOGUE_SUITE.companionAvatars?.find(c => c.id === 'N00102');
    expect(companion).toBeDefined();
    expect(companion?.name).toBe('希魯魯');
    expect(companion?.baseNpcId).toBe('N00101');
  });
});
