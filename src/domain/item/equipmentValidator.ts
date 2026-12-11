import { MasterItem } from '../../data/items';

export interface CharacterAttributesInput {
  level: number;
  attributes: Partial<Record<'STR' | 'DEX' | 'AGI' | 'INT' | 'VIT' | 'SPR' | 'LUK', number>>;
}

export interface EquipValidationResult {
  isValid: boolean;
  reason?: string;
}

export function canEquipItem(character: CharacterAttributesInput, item: MasterItem): EquipValidationResult {
  const req = item.requirements;
  if (!req) return { isValid: true };

  if (req.level !== undefined && character.level < req.level) {
    return { isValid: false, reason: 'LEVEL_TOO_LOW' };
  }

  if (req.attributes) {
    for (const [attr, minVal] of Object.entries(req.attributes)) {
      const charVal = character.attributes[attr as keyof CharacterAttributesInput['attributes']] || 0;
      if (charVal < (minVal || 0)) {
        return { isValid: false, reason: 'ATTRIBUTE_REQUIREMENT_UNMET' };
      }
    }
  }

  return { isValid: true };
}
