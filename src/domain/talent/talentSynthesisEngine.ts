import type { MasterTalent } from './types';
import { TALENTS_BY_ID } from '../../data/talents/masterTalents';

function satisfies(ownedId: string, reqId: string): boolean {
  if (ownedId === reqId) return true;
  const ownedTalent = TALENTS_BY_ID.get(ownedId);
  const reqTalent = TALENTS_BY_ID.get(reqId);
  if (ownedTalent && reqTalent) {
    if (ownedTalent.id === reqTalent.id) return true;
    if (ownedTalent.legacyId && reqTalent.legacyId) {
      const pO = ownedTalent.legacyId.replace(/_\d+$/, ''), pR = reqTalent.legacyId.replace(/_\d+$/, '');
      const tO = Number(ownedTalent.legacyId.match(/\d+$/)?.[0] || 0), tR = Number(reqTalent.legacyId.match(/\d+$/)?.[0] || 0);
      if (pO === pR && tO >= tR && tR > 0) return true;
    }
  }
  const pO = ownedId.replace(/_\d+$/, ''), pR = reqId.replace(/_\d+$/, '');
  const tO = Number(ownedId.match(/\d+$/)?.[0] || 0), tR = Number(reqId.match(/\d+$/)?.[0] || 0);
  return pO === pR && tO >= tR && tR > 0;
}

export function findAvailableSyntheses(owned: readonly string[], recipes: readonly MasterTalent[]): MasterTalent[] {
  return recipes.filter(r => r.synthesizedFrom?.length && r.synthesizedFrom.every(req => owned.some(o => satisfies(o, req))));
}

export function executeSynthesis(owned: readonly string[], targetId: string, recipes: readonly MasterTalent[]): { newOwnedIds: string[]; consumedIds: string[]; success: boolean } {
  const recipe = recipes.find(r => r.id === targetId || r.legacyId === targetId || r.canonicalId === targetId);
  if (!recipe?.synthesizedFrom) return { newOwnedIds: [...owned], consumedIds: [], success: false };
  const consumed: string[] = [];
  for (const req of recipe.synthesizedFrom) {
    const match = owned.find(o => !consumed.includes(o) && satisfies(o, req));
    if (!match) return { newOwnedIds: [...owned], consumedIds: [], success: false };
    consumed.push(match);
  }
  return { newOwnedIds: [...owned.filter(o => !consumed.includes(o)), targetId], consumedIds: consumed, success: true };
}
