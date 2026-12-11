import { MasterItem } from '../../data/items';

export type BowAttackMode = 'RANGED_SHOT' | 'MELEE_BASH';

export interface BowAttackResult {
  isValid: boolean;
  mode: BowAttackMode;
  combinedAtk: number;
  combinedHitBonus: number;
  reason?: string;
}

export function calculateBowAttack(
  bow: MasterItem,
  arrow: MasterItem | null,
  userStr: number = 0
): BowAttackResult {
  const bowAtk = bow.baseAtk || 0;
  const bowHit = bow.advancedModifiers?.hitBonus || 0;

  const isArrowValid = !!(arrow && (arrow.specialEffects?.includes('ARROW_AMMO') || arrow.id.includes('arrow')));

  if (!isArrowValid) {
    // 副手無箭矢或耗盡時：退化為近戰揮弓 (Bow Bash)
    const bashAtk = Math.max(1, Math.floor(bowAtk / 2) + Math.floor(userStr / 2));
    return {
      isValid: true,
      mode: 'MELEE_BASH',
      combinedAtk: bashAtk,
      combinedHitBonus: 0,
      reason: 'OFFHAND_NO_ARROW_MELEE_BASH'
    };
  }

  // 副手裝備箭矢：遠程射擊模式 (RANGED_SHOT)
  const arrowAtk = arrow.baseAtk || 0;
  const arrowHit = arrow.advancedModifiers?.hitBonus || 0;

  return {
    isValid: true,
    mode: 'RANGED_SHOT',
    combinedAtk: bowAtk + arrowAtk,
    combinedHitBonus: bowHit + arrowHit
  };
}

