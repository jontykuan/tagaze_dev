import { describe, it, expect } from 'vitest';
import { evaluateCorpseHarvest, type PartyHarvestSkill } from './corpseHarvestConverter';

describe('Slice 36: Corpse Harvest Converter', () => {
  it('allows corpse loot conversion when party member has corpse_harvest skill', () => {
    const partySkills: PartyHarvestSkill[] = [
      { id: 'SK10102', tags: ['attack'] },
      { id: 'skill_butcher', tags: ['corpse_harvest', 'work'] }
    ];
    expect(evaluateCorpseHarvest(partySkills)).toEqual({ canHarvest: true, lootAllowed: true });
  });

  it('disallows corpse loot when no member has corpse_harvest skill', () => {
    const partySkills: PartyHarvestSkill[] = [
      { id: 'SK10102', tags: ['attack'] },
      { id: 'SK30201', tags: ['heal'] }
    ];
    expect(evaluateCorpseHarvest(partySkills)).toEqual({ canHarvest: false, lootAllowed: false });
  });
});
