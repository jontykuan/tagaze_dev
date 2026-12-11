import type { TownMasterSheet, TownFacilityInstance, FacilityPrototype, MasterNpcSheet, DistrictKey } from './types';
import { ALL_TOWNS } from './towns/index';
import { FACILITY_PROTOTYPES } from './facilities/index';
import { ALL_MASTER_NPCS } from './npcs/index';
import { TOWN_ID, FACILITY_TYPE, NPC_ID, QUEST_ACT_ID, type TownId, type FacilityTypeId, type NpcId, type QuestActId } from './constants';

export class WorldRepository {
  private towns: Map<number, TownMasterSheet> = new Map();
  private townsByKey: Map<string, TownMasterSheet> = new Map();

  private facilityPrototypes: Map<number, FacilityPrototype> = new Map();
  private facilityPrototypesByKey: Map<string, FacilityPrototype> = new Map();

  private masterNpcs: Map<number, MasterNpcSheet> = new Map();
  private masterNpcsByKey: Map<string, MasterNpcSheet> = new Map();

  constructor() {
    this.initialize();
  }

  private initialize() {
    // 1. Index Towns
    for (const town of ALL_TOWNS) {
      this.towns.set(town.id, town);
      this.townsByKey.set(town.stringKey, town);
      this.townsByKey.set(`TW${String(town.id).padStart(5, '0')}`, town);
    }

    // 2. Index Facility Prototypes
    for (const proto of FACILITY_PROTOTYPES) {
      this.facilityPrototypes.set(proto.typeId, proto);
      this.facilityPrototypesByKey.set(proto.stringKey, proto);
      this.facilityPrototypesByKey.set(`FC${String(proto.typeId).padStart(5, '0')}`, proto);
    }

    // 3. Index Master NPCs
    for (const npc of ALL_MASTER_NPCS) {
      this.masterNpcs.set(npc.id, npc);
      this.masterNpcsByKey.set(npc.stringKey, npc);
      this.masterNpcsByKey.set(`NP${String(npc.id).padStart(5, '0')}`, npc);
    }
  }

  public getTown(identifier: number | string): TownMasterSheet | undefined {
    if (typeof identifier === 'number') return this.towns.get(identifier);
    return this.townsByKey.get(identifier);
  }

  public getFacilityPrototype(identifier: number | string): FacilityPrototype | undefined {
    if (typeof identifier === 'number') return this.facilityPrototypes.get(identifier);
    return this.facilityPrototypesByKey.get(identifier);
  }

  public getMasterNpc(identifier: number | string): MasterNpcSheet | undefined {
    if (typeof identifier === 'number') return this.masterNpcs.get(identifier);
    return this.masterNpcsByKey.get(identifier);
  }

  public getNpc(identifier: number | string): MasterNpcSheet | undefined {
    return this.getMasterNpc(identifier);
  }

  public getAllTowns(): TownMasterSheet[] {
    return Array.from(this.towns.values());
  }

  public getAllMasterNpcs(): MasterNpcSheet[] {
    return Array.from(this.masterNpcs.values());
  }

  /**
   * Get all facility instances in a town, optionally filtered by district
   */
  public getTownFacilities(townId: number | string, districtId?: DistrictKey): TownFacilityInstance[] {
    const town = this.getTown(townId);
    if (!town) return [];
    if (!districtId) return town.facilities;
    return town.facilities.filter(f => f.districtId === districtId);
  }

  /**
   * Universal Dynamic NPC Presence Query (零 Hardcode 動態派駐求值器)
   * Resolves which NPCs are currently present in a specific facility during an active quest act.
   */
  public getPresentNpcsInFacility(
    townId: number | string,
    facilityTypeId: number | string,
    activeAct: string | number = 'act_10000_00'
  ): MasterNpcSheet[] {
    const resolvedTown = this.getTown(townId);
    const resolvedProto = this.getFacilityPrototype(facilityTypeId);
    if (!resolvedTown || !resolvedProto) return [];

    const ACT_KEY_MAP: Record<string, number> = {
      // Canonical Prologue
      act_10000_00: 10000,
      act_10000_01: 10001,
      act_10000_02: 10002,
      act_10000_03: 10003,
      act_10000_04: 10004,
      act_10000_05: 10005,
      // Canonical Oasis
      act_10010_01: 10101,
      act_10010_02: 10102,
      act_10010_03: 10103,
      act_10010_04: 10104,
      act_10010_05: 10105,
      act_10010_06: 10106,
      // Canonical Forest
      act_10020_01: 10201,
      act_10020_02: 10202,
      act_10020_03: 10203,
      act_10020_04: 10204,
      act_10020_05: 10205,
      act_10020_06: 10206,
      act_10020_07: 10207,
      // Canonical Epilogue
      act_10030_01: 10301,
      act_10030_02: 10302,
      act_10030_03a: 10303,
      act_10030_03b: 10304,
      // Sidequests
      act_10101_01: 11001,
      act_10102_01: 11002,
      act_10103_01: 11003,
      act_10104_01: 11004,
      act_10105_01: 11005,
      act_10106_01: 11006,
      act_10107_01: 11007,
      act_10101_08a: 11011,
      act_10101_09a: 11012,
      act_10101_10a: 11013,
      act_10101_11a: 11014,
      act_10101_12a: 11015,
      act_10101_13a: 11016,
      act_10101_08b: 11017,
      act_10101_09b: 11018,
      act_10101_10b: 11019,
      act_10101_11b: 11020,
      act_10101_12b: 11021,
      act_10101_13b: 11022,
      side_pipi: 11001,
      side_mumu: 11002,
      side_couple: 11003,
      side_foca: 11004
    };

    let actId = 10000;

    if (typeof activeAct === 'number') {
      actId = activeAct;
    } else {
      const normActKey = String(activeAct);
      if (ACT_KEY_MAP[normActKey]) {
        actId = ACT_KEY_MAP[normActKey];
      } else {
        const canonicalMatch = /^act_(\d{5})_(\d+)/.exec(normActKey);
        if (canonicalMatch) {
          const suiteCode = parseInt(canonicalMatch[1], 10);
          const stageIndex = parseInt(canonicalMatch[2], 10);
          if (suiteCode === 10000) actId = 10000 + stageIndex;
          else if (suiteCode === 10010) actId = 10100 + stageIndex;
          else if (suiteCode === 10020) actId = 10200 + stageIndex;
          else if (suiteCode === 10030) actId = 10300 + stageIndex;
          else if (suiteCode >= 10100) actId = 11000 + (suiteCode - 10100);
          else actId = 10000 + stageIndex;
        } else {
          actId = 10000 + (parseInt(normActKey.replace(/\D/g, ''), 10) || 0);
        }
      }
    }

    const presentNpcs: MasterNpcSheet[] = [];

    for (const npc of this.masterNpcs.values()) {
      for (const rule of npc.presenceRules) {
        // Match Town and Facility Type
        const matchTown = rule.targetTownId === resolvedTown.id;
        const matchFac = rule.targetFacilityTypeId === resolvedProto.typeId;

        if (!matchTown || !matchFac) continue;
        if (rule.isVisible === false) continue;

        // Check Act Range
        let withinActRange = true;
        if (rule.minActId && actId < rule.minActId) {
          withinActRange = false;
        }
        if (rule.maxActId && actId > rule.maxActId) {
          withinActRange = false;
        }
        if (rule.minActKey) {
          const minId = ACT_KEY_MAP[rule.minActKey];
          if (minId && actId < minId) withinActRange = false;
        }
        if (rule.maxActKey) {
          const maxId = ACT_KEY_MAP[rule.maxActKey];
          if (maxId && actId > maxId) withinActRange = false;
        }

        if (withinActRange) {
          presentNpcs.push(npc);
          break; // Stop evaluating more rules for this NPC in this facility
        }
      }
    }

    return presentNpcs;
  }
}

export const worldRepo = new WorldRepository();
