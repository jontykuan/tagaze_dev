import { BlackboardContext } from '../../../domain/event/eventLock';
import { MasterFacility, MasterNpcEntry, SEEDED_FACILITIES } from '../../../server/db/gameData';
import { worldRepo } from '../../../domain/world/WorldRepository';
import { StoryDialogueEngine, NpcDialogueResponse } from '../../../domain/story/storyDialogueEngine';
import { findMasterNpc } from '../../../data/facilitiesAndNpcs';

export class ActionSlice {
  public visitedNpcs: Record<string, boolean> = {};
  private notifyFn: () => void;

  constructor(notifyFn: () => void) {
    this.notifyFn = notifyFn;
  }

  public markNpcVisited(npcId: string, numericNpcId?: number | string) {
    this.visitedNpcs[npcId] = true;
    if (numericNpcId) {
      this.visitedNpcs[String(numericNpcId)] = true;
    }
    const npcAliasMap: Record<string, string> = {
      'totoro': 'NP05004', 'NP05004': 'totoro',
      'foca': 'NP05005', 'NP05005': 'foca',
      'lemei': 'NP05006', 'NP05006': 'lemei',
      'teyna': 'NP05007', 'NP05007': 'teyna',
      'hiruru': 'NP05001', 'NP05001': 'hiruru',
      'beja': 'NP05002', 'NP05002': 'beja',
      'barney': 'NP05003', 'NP05003': 'barney',
      'zomi': 'NP05009', 'NP05009': 'zomi',
      'sanai': 'NP05010', 'NP05010': 'sanai',
      'gagarai': 'NP05011', 'NP05011': 'gagarai',
      'mumu': 'NP05013', 'NP05013': 'mumu'
    };
    if (npcAliasMap[npcId]) {
      this.visitedNpcs[npcAliasMap[npcId]] = true;
    }
    const canonical = findMasterNpc(npcId) ?? (npcAliasMap[npcId] ? findMasterNpc(npcAliasMap[npcId]) : undefined);
    if (canonical) {
      this.visitedNpcs[canonical.id] = true;
      if (canonical.numericId !== undefined) {
        this.visitedNpcs[String(canonical.numericId)] = true;
      }
    }
    this.notifyFn();
  }

  public getFacilityNpcs(
    facilityId: string,
    currentActId: string = 'act_00',
    dbNpcs: MasterNpcEntry[] = [],
    dbFacilities: MasterFacility[] = SEEDED_FACILITIES
  ): MasterNpcEntry[] {
    const proto = worldRepo.getFacilityPrototype(facilityId as any);
    const targetTownId = 1001;
    const targetFacilityTypeId = proto ? proto.typeId : facilityId;

    const dynamicNpcs = worldRepo.getPresentNpcsInFacility(targetTownId, targetFacilityTypeId, currentActId as any);

    if (dynamicNpcs && dynamicNpcs.length > 0) {
      return (dynamicNpcs.map(n => ({
        id: n.id ? `NP${String(n.id).padStart(5, '0')}` : (n.stringKey || n.name),
        stringKey: n.stringKey,
        numericId: n.id,
        name: n.name,
        role: n.roleTitle,
        defaultDialogue: n.defaultDialogue,
        services: ((n.services || []) as any[]).map((s, idx) => ({
          id: s.id || `srv_${idx}`,
          serviceType: s.serviceType || s.actionType,
          label: s.label,
          actionType: s.actionType
        }))
      })) as any) as MasterNpcEntry[];
    }
    const facility = dbFacilities.find(f => f.id === facilityId);
    if (!facility) return [];
    const facilityNpcIds = (facility as any).npcIds || [];
    return dbNpcs.filter(npc => facilityNpcIds.includes(npc.id));
  }

  public interactWithFacilityNpc(
    facilityId: string,
    npcId: string,
    currentStoryActId: string,
    blackboardCtx: BlackboardContext
  ): any {
    this.markNpcVisited(npcId);

    const response = StoryDialogueEngine.evaluate({
      actId: currentStoryActId,
      facilityId,
      npcId,
      blackboardContext: blackboardCtx
    });

    this.notifyFn();
    return response;
  }

  public reset() {
    this.visitedNpcs = {};
  }
}
