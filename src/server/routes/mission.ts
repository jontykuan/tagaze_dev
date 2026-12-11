import type { FastifyPluginAsync } from 'fastify';
import { db } from '../db/inMemoryDb';
import { TickScheduler } from '../engine/tickScheduler';
import type { Party, PartyRole, RecruitmentRule } from '../../domain/mission/types';

export function createPartyHelper(
  leaderId: string,
  leaderName: string,
  leaderRole: PartyRole,
  rule: RecruitmentRule,
  destination: string
): Party {
  return {
    id: `party_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    leaderId,
    destination,
    status: 'recruiting',
    rule,
    members: [
      {
        characterId: leaderId,
        name: leaderName,
        role: leaderRole,
        isLeader: true,
        joinedAt: new Date().toISOString()
      }
    ],
    pendingApplicants: [],
    createdAt: new Date().toISOString()
  };
}

export function applyToPartyHelper(
  party: Party,
  characterId: string,
  characterName: string,
  role: PartyRole,
  charLevel: number = 1,
  password?: string,
  // [STEP6 設計決定 9] 審核制申請附的一句自我介紹；只存於待審核紀錄。
  introduction?: string
): Party {
  if (party.status !== 'recruiting') {
    throw new Error(`Party is not open for recruitment (status: ${party.status})`);
  }

  if (party.members.some((m) => m.characterId === characterId)) {
    throw new Error('Character already in party');
  }

  if (party.rule.minLevel && charLevel < party.rule.minLevel) {
    throw new Error(`Level requirement not met (required: Lv.${party.rule.minLevel}, current: Lv.${charLevel})`);
  }

  if (party.rule.type === 'password' && party.rule.password && password !== party.rule.password) {
    throw new Error('Incorrect party password');
  }

  if (party.rule.type === 'invite_only' && !party.rule.allowedCharacterIds?.includes(characterId)) {
    throw new Error('Party is invite only');
  }

  if (party.members.length >= (party.rule.maxMembers || 8)) {
    throw new Error('Party is full');
  }

  // Approval required mode
  if (party.rule.type === 'approval_required') {
    const pending = party.pendingApplicants || [];
    if (pending.some((p) => p.characterId === characterId)) {
      throw new Error('Application already pending review');
    }
    return {
      ...party,
      pendingApplicants: [
        ...pending,
        {
          characterId,
          name: characterName,
          role,
          level: charLevel,
          appliedAt: new Date().toISOString(),
          ...(introduction !== undefined ? { introduction } : {})
        }
      ]
    };
  }

  const updatedMembers = [
    ...party.members,
    {
      characterId,
      name: characterName,
      role,
      isLeader: false,
      joinedAt: new Date().toISOString()
    }
  ];

  return {
    ...party,
    members: updatedMembers
  };
}

export const missionRoutes: FastifyPluginAsync = async (server) => {
  // POST /api/parties - Create Party
  server.post<{
    Body: {
      leaderId: string;
      leaderRole: PartyRole;
      destination: string;
      recruitmentType?: 'open' | 'approval_required' | 'invite_only' | 'password';
      departureRule?: 'immediate_when_full' | 'timed_departure' | 'manual_by_leader';
      maxMembers?: number;
      minLevel?: number;
      password?: string;
      allowedCharacterIds?: string[];
    };
  }>('/api/parties', async (request, reply) => {
    const {
      leaderId,
      leaderRole,
      destination,
      recruitmentType = 'open',
      departureRule = 'manual_by_leader',
      maxMembers = 8,
      minLevel,
      password,
      allowedCharacterIds
    } = request.body;

    const leaderChar = db.characters.get(leaderId);
    if (!leaderChar) {
      reply.status(404);
      return { error: 'Leader character not found' };
    }

    const party = createPartyHelper(
      leaderId,
      leaderChar.name,
      leaderRole,
      {
        type: recruitmentType,
        departureRule,
        maxMembers,
        minLevel,
        password,
        allowedCharacterIds,
        requiredRoles: { vanguard: 1, scout: 1 }
      },
      destination
    );

    db.parties.set(party.id, party);
    return { success: true, party };
  });

  // GET /api/parties - List Open Parties with Visibility Scoping
  server.get<{ Querystring: { characterId?: string } }>('/api/parties', async (request) => {
    const { characterId } = request.query || {};
    const openParties = Array.from(db.parties.values())
      .filter((p) => p.status === 'recruiting')
      .filter((p) => {
        if (p.rule.type === 'invite_only') {
          if (!characterId) return false;
          return (
            p.leaderId === characterId ||
            p.rule.allowedCharacterIds?.includes(characterId) ||
            p.members.some((m) => m.characterId === characterId)
          );
        }
        return true;
      });
    return { parties: openParties };
  });

  // POST /api/parties/:id/apply - Apply/Join Party
  server.post<{
    Params: { id: string };
    Body: { characterId: string; role: PartyRole; password?: string };
  }>('/api/parties/:id/apply', async (request, reply) => {
    const party = db.parties.get(request.params.id);
    if (!party) {
      reply.status(404);
      return { error: 'Party not found' };
    }

    const char = db.characters.get(request.body.characterId);
    if (!char) {
      reply.status(404);
      return { error: 'Character not found' };
    }

    try {
      const updatedParty = applyToPartyHelper(
        party,
        request.body.characterId,
        char.name,
        request.body.role,
        char.level || 1,
        request.body.password
      );
      db.parties.set(updatedParty.id, updatedParty);
      return { success: true, party: updatedParty };
    } catch (err: any) {
      reply.status(400);
      return { error: err.message };
    }
  });

  // POST /api/parties/:id/review - Captain Review Applicant
  server.post<{
    Params: { id: string };
    Body: { leaderId: string; applicantId: string; approve: boolean };
  }>('/api/parties/:id/review', async (request, reply) => {
    const party = db.parties.get(request.params.id);
    if (!party) {
      reply.status(404);
      return { error: 'Party not found' };
    }

    if (party.leaderId !== request.body.leaderId) {
      reply.status(403);
      return { error: 'Only party leader can review applicants' };
    }

    const pending = party.pendingApplicants || [];
    const applicant = pending.find((a) => a.characterId === request.body.applicantId);
    if (!applicant) {
      reply.status(404);
      return { error: 'Applicant not found in pending list' };
    }

    const remainingApplicants = pending.filter((a) => a.characterId !== request.body.applicantId);

    if (request.body.approve) {
      if (party.members.length >= (party.rule.maxMembers || 8)) {
        reply.status(400);
        return { error: 'Party is already full' };
      }
      party.members.push({
        characterId: applicant.characterId,
        name: applicant.name,
        role: applicant.role,
        isLeader: false,
        joinedAt: new Date().toISOString()
      });
    }

    party.pendingApplicants = remainingApplicants;
    db.parties.set(party.id, party);
    return { success: true, party, approved: request.body.approve };
  });

  // POST /api/parties/:id/start - Start Mission
  server.post<{ Params: { id: string } }>('/api/parties/:id/start', async (request, reply) => {
    const party = db.parties.get(request.params.id);
    if (!party) {
      reply.status(404);
      return { error: 'Party not found' };
    }

    if (party.status !== 'recruiting') {
      reply.status(400);
      return { error: `Party already started or disbanded (status: ${party.status})` };
    }

    party.status = 'in_mission';
    db.parties.set(party.id, party);

    const session = TickScheduler.createMissionSession(party.id, party.destination, 8);
    return { success: true, missionId: session.id, session };
  });

  // GET /api/missions/:id - Query Mission Status
  server.get<{ Params: { id: string } }>('/api/missions/:id', async (request, reply) => {
    const session = db.missions.get(request.params.id);
    if (!session) {
      reply.status(404);
      return { error: 'Mission session not found' };
    }
    return {
      mission: {
        id: session.id,
        partyId: session.partyId,
        destination: session.destination,
        currentTick: session.currentTick,
        maxTicks: session.maxTicks,
        status: session.status,
        logs: session.logs,
        settlementMarkers: session.settlementMarkers || session.pool.getCounts().settlement,
        poolSnapshot: session.pool.getCounts()
      }
    };
  });

  // POST /api/missions/:id/tick - Trigger Single Tick (for bot simulation / fast-forward)
  server.post<{ Params: { id: string } }>('/api/missions/:id/tick', async (request, reply) => {
    const session = db.missions.get(request.params.id);
    if (!session) {
      reply.status(404);
      return { error: 'Mission session not found' };
    }

    try {
      const result = TickScheduler.advanceTick(session);
      return { success: true, result };
    } catch (err: any) {
      reply.status(400);
      return { error: err.message };
    }
  });
};
