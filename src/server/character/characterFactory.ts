import { createCharacter, calculateDerivedStats, RACE_PROFILES } from '../../domain/character/character';
import type { RaceType, Gender, BackgroundType } from '../../domain/character/types';
import type { StoredCharacter } from '../db/fileDb';
import { generateCharacterPublicId } from '../../domain/social/characterIdGenerator';

/**
 * 新角色紀錄建構（A 案第 8 步自 worker.ts routeCharacter 抽出；
 * 邏輯逐字相同，只換呼叫端）。
 *
 * 呼叫端有二：
 * - Worker REST：POST /api/characters（第 4 步）。
 * - MCP：game_create_character（第 8 步；Muse 名下建角）。
 *
 * 回傳的 fullChar 不含 userId，由呼叫端補上歸屬後再 saveCharacter。
 */
export function buildFullCharacter(args: {
  playerName: string;
  race: RaceType;
  gender: Gender;
  origin?: BackgroundType;
  userId: string;
}): StoredCharacter {
  const { playerName, race, gender, userId } = args;
  const origin = (args.origin || 'commoner') as BackgroundType;
  const char = createCharacter(playerName, race, origin);
  const derived = calculateDerivedStats(char);

  const createdAt = Date.now();
  const hashId = generateCharacterPublicId(userId || 'default_user', createdAt);

  const fullChar = {
    ...char,
    combatStats: derived,
    gender: gender || 'male',
    hashId,
    createdAt,
    bio: '',
    peakReputation: char.reputation || 0,
    friends: [],
    mailbox: [],
    skillThresholdMode: 'simple' as const,
    skillThresholds: {},
    formulaSlots: [null, null, null],
    skills: {
      SK10102: 1,
      SK30102: 1,
      SK40103: 1,
      SK50101: 1
    },
    inventory: [],
    equippedItems: [],
    learnedSkills: [],
    equippedSkills: [],
    currentRegion: '聖都安迦羅',
    currentTownId: 1001,
    currentStoryActId: 'act_10000_00',
    currentStoryNodeIndex: 0,
    completedActs: [],
    title: ''
  };
  return fullChar as unknown as StoredCharacter;
}

export { RACE_PROFILES };
