import type { FastifyPluginAsync } from 'fastify';
import { db } from '../db/inMemoryDb';
import { fileDb } from '../db/fileDb';
import { createCharacter, calculateDerivedStats, RACE_PROFILES } from '../../domain/character/character';
import type { RaceType, Gender } from '../../domain/character/types';
import { logAuditEvent } from '../utils/auditLogger';
import { generateCharacterPublicId, isNicknameAvailable } from '../../domain/social/characterIdGenerator';

export const characterRoutes: FastifyPluginAsync = async (server) => {
  // POST /api/characters - Create character
  server.post<{
    Body: {
      userId: string;
      playerName: string;
      gender: Gender;
      race: RaceType;
    };
  }>('/api/characters', async (request, reply) => {
    const { userId, playerName, gender, race } = request.body;

    if (!playerName || !race || !gender) {
      reply.status(400);
      return { error: 'Missing required character fields (playerName, race, gender)' };
    }

    // Check unique nickname across active characters
    const activeChars = [...Array.from(db.characters.values()), ...fileDb.getAllCharacters()];
    const activeNames = Array.from(new Set(activeChars.map((c: any) => c.playerName || c.name))).filter(Boolean);
    if (!isNicknameAvailable(playerName, activeNames)) {
      reply.status(400);
      return {
        error: 'NICKNAME_COLLISION',
        message: '[系統] 該暱稱已被其他冒險者登記。'
      };
    }

    // Check account character limit (Max 3)
    let user = db.users.get(userId);
    if (!user) {
      user = { id: userId, characterIds: [] };
      db.users.set(userId, user);
    }

    if (user.characterIds.length >= 3) {
      reply.status(400);
      return { error: '[系統] 角色數量已達上限3名。' };
    }

    // Validate race string against canon RACE_PROFILES
    if (!(race in RACE_PROFILES)) {
      reply.status(400);
      return {
        error: 'INVALID_RACE',
        message: `Invalid race: "${race}". Allowed races: human, highlander, half_elf, halfling, swamp_kin, beast_kin.`,
        validRaces: ['human', 'highlander', 'half_elf', 'halfling', 'swamp_kin', 'beast_kin']
      };
    }

    const validRace: RaceType = race as RaceType;
    const origin = (request.body as any).origin || 'commoner';
    const char = createCharacter(playerName, validRace, origin);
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
        'SK10102': 1,
        'SK30102': 1,
        'SK40103': 1,
        'SK50101': 1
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

    db.characters.set(char.id, fullChar as any);
    user.characterIds.push(char.id);

    try {
      fileDb.saveCharacter({
        ...fullChar,
        userId: userId || 'default_user'
      } as any);
    } catch {}

    logAuditEvent('CHAR', char.id, 'CREATE_CHARACTER', { name: char.playerName, userId });
    return { success: true, character: fullChar };
  });

  // GET /api/characters/user/:userId - Fetch all characters for user
  server.get<{ Params: { userId: string } }>('/api/characters/user/:userId', async (request, reply) => {
    const chars = fileDb.getCharactersForUser(request.params.userId);
    return { success: true, characters: chars };
  });

  // DELETE /api/characters/:id - Delete character
  server.delete<{ Params: { id: string } }>('/api/characters/:id', async (request, reply) => {
    const charId = request.params.id;
    db.characters.delete(charId);
    const ok = fileDb.deleteCharacter(charId);
    if (!ok) {
      reply.status(404);
      return { error: 'Character not found or could not be deleted' };
    }
    logAuditEvent('CHAR', charId, 'DELETE_CHARACTER');
    return { success: true };
  });

  // GET /api/characters/:id - Fetch character profile
  server.get<{ Params: { id: string } }>('/api/characters/:id', async (request, reply) => {
    const char = db.characters.get(request.params.id) || fileDb.getCharacterById(request.params.id);
    if (!char) {
      reply.status(404);
      return { error: 'Character not found' };
    }
    return { character: char };
  });

  // PUT /api/characters/:id/skills/thresholds - Configure Skill Thresholds
  server.put<{
    Params: { id: string };
    Body: {
      skillThresholdMode?: 'simple' | 'advanced';
      skillThresholds?: Record<string, any>;
      formulaSlots?: Array<any[] | null>;
    };
  }>('/api/characters/:id/skills/thresholds', async (request, reply) => {
    const char = db.characters.get(request.params.id);
    if (!char) {
      reply.status(404);
      return { error: 'Character not found' };
    }

    if (request.body.skillThresholdMode !== undefined) {
      (char as any).skillThresholdMode = request.body.skillThresholdMode;
    }
    if (request.body.skillThresholds !== undefined) {
      (char as any).skillThresholds = request.body.skillThresholds;
    }
    if (request.body.formulaSlots !== undefined) {
      (char as any).formulaSlots = request.body.formulaSlots;
    }

    try {
      const stored = fileDb.getCharacterById(request.params.id);
      if (stored) {
        if (request.body.skillThresholdMode !== undefined) stored.skillThresholdMode = request.body.skillThresholdMode;
        if (request.body.skillThresholds !== undefined) stored.skillThresholds = request.body.skillThresholds;
        if (request.body.formulaSlots !== undefined) stored.formulaSlots = request.body.formulaSlots;
        fileDb.saveCharacter(stored);
      }
    } catch {}

    return {
      success: true,
      skillThresholdMode: (char as any).skillThresholdMode,
      skillThresholds: (char as any).skillThresholds,
      formulaSlots: (char as any).formulaSlots
    };
  });
};
