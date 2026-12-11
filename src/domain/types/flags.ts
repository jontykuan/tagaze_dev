/**
 * Unified Flag Naming Standard & Database Encoding Mappings
 * Format: [DOMAIN]_[NUMERIC_ID]_[STATE]
 */

export type CanonicalFlagDomain =
  | 'QUEST'
  | 'NPC'
  | 'FAC'
  | 'COMM'
  | 'TOWN'
  | 'ITEM'
  | 'SYS';

export function makeFlagKey(
  domain: CanonicalFlagDomain,
  id: number | string,
  state: string
): string {
  const cleanId = String(id).toUpperCase().replace(/^[^0-9A-Z]+/, '');
  const cleanState = state.toUpperCase().replace(/\s+/g, '_');
  return `${domain}_${cleanId}_${cleanState}`;
}

export const CANONICAL_FLAGS = {
  // Totoro (5004)
  NPC_5004_TALKED_ACT01: 'NPC_5004_TALKED_ACT01',

  // Foca (5005)
  NPC_5005_KNIFE_DEPOSIT_PAID: 'NPC_5005_KNIFE_DEPOSIT_PAID',
  NPC_5005_KNIFE_DEPOSIT_REFUNDED: 'NPC_5005_KNIFE_DEPOSIT_REFUNDED',
  NPC_5005_FORGE_ARMOR_UNLOCKED: 'NPC_5005_FORGE_ARMOR_UNLOCKED',
  NPC_5005_MUSCLE_AWAKENED: 'NPC_5005_MUSCLE_AWAKENED',
  NPC_5005_HUNDREDFOLD_FORGING_ATTEMPTED: 'NPC_5005_HUNDREDFOLD_FORGING_ATTEMPTED',

  // Kaidra (5008)
  NPC_5008_MAGIC_UNLOCKED: 'NPC_5008_MAGIC_UNLOCKED',

  // Gagarai (5011) & Zomi (5009)
  NPC_5011_5009_HARMONIOUS: 'NPC_5011_5009_HARMONIOUS',

  // Mumu (5013)
  NPC_5013_TRAINING_UNLOCKED: 'NPC_5013_TRAINING_UNLOCKED',

  // Germien (5014)
  NPC_5014_TRAINING_UNLOCKED: 'NPC_5014_TRAINING_UNLOCKED',

  // Town & Facilities (1001 Ankala)
  TOWN_1001_SEWER_UNLOCKED: 'TOWN_1001_SEWER_UNLOCKED',

  // System & Special Keys
  SYS_PIGEON_HIDEOUT_UNLOCKED: 'SYS_PIGEON_HIDEOUT_UNLOCKED',
  SYS_PIGEON_HIDEOUT_CLOSED: 'SYS_PIGEON_HIDEOUT_CLOSED',
  SYS_STIR_SECRET_UNLOCKED: 'SYS_STIR_SECRET_UNLOCKED',
  SYS_STIR_AWAKENED_KEY: 'SYS_STIR_AWAKENED_KEY',
} as const;

export type CanonicalFlagKey =
  (typeof CANONICAL_FLAGS)[keyof typeof CANONICAL_FLAGS];

/**
 * Resolves a flag's boolean or primitive value strictly from the unified canonical key.
 */
export function getFlag(flags: Record<string, any> | undefined, key: string): any {
  if (!flags) return undefined;
  return flags[key];
}

/**
 * Sets a flag value strictly into the unified canonical key.
 */
export function setFlag(
  flags: Record<string, any>,
  key: string,
  value: any
): Record<string, any> {
  flags[key] = value;
  return flags;
}
