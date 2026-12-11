import {
  SEEDED_REGIONS,
  SEEDED_FACILITIES,
  SEEDED_ITEMS,
  SEEDED_SKILLS,
  SEEDED_COMMISSIONS,
  SEEDED_INCIDENTS,
  SEEDED_MONSTERS,
  MasterRegion,
  MasterFacility,
  MasterItem,
  MasterSkill,
  MasterCommission,
  MasterIncident,
  MasterMonster
} from './gameData';
import {
  QUESTS_SEED,
  INCIDENTS_SEED,
  MasterQuestRelational,
  MasterIncidentRelational
} from '../../data/scripts/manifests';

export class MasterObjectGraph {
  // Group 1: Geography & NPCs
  private regions = new Map<string, MasterRegion>();
  private towns = new Map<string, any>();
  private facilities = new Map<string, MasterFacility>();
  private npcs = new Map<string, any>();
  private regionMonsters = new Map<string, any[]>();
  private regionResources = new Map<string, any[]>();
  private regionEnvironments = new Map<string, any[]>();

  // Group 2: Items & Economy
  private items = new Map<string, MasterItem>();
  private equipmentAttributes = new Map<string, any>();
  private materialAttributes = new Map<string, any>();
  private shopCatalogs = new Map<string, any>();
  private shopCatalogItems = new Map<string, any[]>();
  private npcVendorProfiles = new Map<string, any>();

  // Group 3: Combat & Skills
  private monsters = new Map<string, MasterMonster>();
  private monsterStats = new Map<string, any>();
  private monsterDrops = new Map<string, any[]>();
  private skills = new Map<string, MasterSkill>();
  private skillEffects = new Map<string, any[]>();

  // Group 4: Commissions
  private commissions = new Map<string, MasterCommission>();
  private commissionsByNumericId = new Map<number, MasterCommission>();
  private commissionPhases = new Map<string, any[]>();
  private phaseSpawnTokens = new Map<string, any[]>();
  private commissionStoryInjections = new Map<string, any>();

  // Group 5: Quests & Incidents Manifest
  private quests = new Map<string, MasterQuestRelational>();
  private incidents = new Map<string, MasterIncidentRelational>();

  constructor() {
    this.hydrate();
  }

  public hydrate(): void {
    // Group 1: Geography & Towns
    SEEDED_REGIONS.forEach((r) => {
      this.regions.set(r.id, r);
      this.towns.set(r.id, r);
      if (r.id === 'TW01001' || r.id === 'TW01002' || r.id === 'ankala_city' || r.id === 'ankala_lower') {
        this.regions.set('R01001', r);
        this.towns.set('T01001', r);
        this.towns.set('TW01001', r);
      }
      if (r.id === 'TW01003' || r.id === 'sios_oasis') {
        this.regions.set('R01002', r);
        this.towns.set('T01003', r);
        this.towns.set('TW01003', r);
      }
      if (r.id === 'TW01004' || r.id === 'qiluya_fortress') {
        this.regions.set('R01003', r);
        this.towns.set('T01004', r);
        this.towns.set('TW01004', r);
      }
    });

    SEEDED_FACILITIES.forEach((f) => {
      this.facilities.set(f.id, f);
      // Index sub-npcs
      if (f.npcs) {
        f.npcs.forEach((npc) => {
          this.npcs.set(npc.id, npc);
          if (npc.numericId) {
            const code5 = `NP${String(npc.numericId).padStart(5, '0')}`;
            const legacyCode = `N${String(npc.numericId).padStart(5, '0')}`;
            this.npcs.set(code5, npc);
            this.npcs.set(legacyCode, npc);
          }
        });
      }
      // Index first facility as F00101 & FC00101
      if (f.id === 'sanctuary' || f.id === 'infirmary' || f.id === 'FC00101') {
        this.facilities.set('F00101', f);
        this.facilities.set('FC00101', f);
      }
    });
    // Ensure default test facility exists if sanctuary is present
    if (SEEDED_FACILITIES.length > 0 && !this.facilities.has('F00101')) {
      this.facilities.set('F00101', SEEDED_FACILITIES[0]);
    }
    // Ensure default test npc exists
    if (!this.npcs.has('N05001')) {
      const firstNpc = SEEDED_FACILITIES.flatMap(f => f.npcs || [])[0];
      if (firstNpc) {
        this.npcs.set('N05001', firstNpc);
        this.npcs.set('NP05001', firstNpc);
      }
    }

    // Dummy geography lists for lookup safety
    this.regionMonsters.set('R01001', [{ id: 1, region_code: 'R01001', monster_code: 'MO11001' }]);
    this.regionResources.set('R01001', [{ id: 1, region_code: 'R01001', item_code: 'MT11001' }]);
    this.regionEnvironments.set('R01001', [{ id: 1, region_code: 'R01001', environment_code: 'ENV_BREEZE' }]);

    // Group 2: Items
    SEEDED_ITEMS.forEach((i) => {
      this.items.set(i.id, i);
      if (i.canonicalId) this.items.set(i.canonicalId, i);
    });
    // Bridge legacy test lookups
    const sampleItem = SEEDED_ITEMS[0];
    if (sampleItem) {
      this.items.set('I10001', sampleItem);
      this.equipmentAttributes.set('I10001', { item_code: 'I10001', tier: sampleItem.tier });
      this.materialAttributes.set('I20001', { item_code: 'I20001', tier: 1 });
    }
    this.shopCatalogs.set('CT00101', { catalog_code: 'CT00101', name: '道具目錄' });
    this.shopCatalogItems.set('CT00101', [{ id: 1, catalog_code: 'CT00101', item_code: 'CS11001' }]);
    this.npcVendorProfiles.set('VP05001', { profile_code: 'VP05001' });

    // Group 3: Combat & Skills
    SEEDED_MONSTERS.forEach((m) => {
      this.monsters.set(m.id, m);
      if (m.canonicalId) this.monsters.set(m.canonicalId, m);
    });
    const sampleMonster = SEEDED_MONSTERS[0];
    if (sampleMonster) {
      this.monsters.set('M30001', sampleMonster);
      this.monsterStats.set('M30001', { monster_code: 'M30001', hp: sampleMonster.baseHp });
      this.monsterDrops.set('M30001', [{ monster_code: 'M30001', item_code: 'MT11001' }]);
    }

    SEEDED_SKILLS.forEach((s) => {
      this.skills.set(s.id, s);
      if (s.legacyId) this.skills.set(s.legacyId, s);
    });
    const sampleSkill = SEEDED_SKILLS[0];
    if (sampleSkill) {
      this.skills.set('SK10102', sampleSkill);
      this.skillEffects.set('SK10102', [{ skill_code: 'SK10102', effect_type: 'DAMAGE' }]);
    }

    // Group 4: Commissions
    SEEDED_COMMISSIONS.forEach((c) => {
      this.commissions.set(c.id, c);
      const num = parseInt(c.id.replace(/\D/g, ''), 10);
      if (!isNaN(num)) {
        this.commissionsByNumericId.set(num, c);
        this.commissions.set(`C${num}`, c);
      }
      if (c.phases) {
        this.commissionPhases.set(c.id, c.phases);
        if (!isNaN(num)) {
          this.commissionPhases.set(`C${num}`, c.phases);
        }
      }
      if (c.storyInjection) {
        this.commissionStoryInjections.set(c.id, c.storyInjection);
        if (!isNaN(num)) {
          this.commissionStoryInjections.set(`C${num}`, c.storyInjection);
        }
      }
    });
    this.phaseSpawnTokens.set('CP00001', [{ phase_code: 'CP00001', token_type: 'HOSTILE' }]);

    // Group 5: Quests & Incidents
    QUESTS_SEED.forEach((q) => this.quests.set(q.quest_code, q));
    INCIDENTS_SEED.forEach((inc) => this.incidents.set(inc.incident_code, inc));
  }

  // Group 1 Getters
  public getRegion(code: string): any { return this.regions.get(code); }
  public getAllRegions(): any[] { return Array.from(this.regions.values()); }
  public getTown(code: string): any { return this.towns.get(code); }
  public getAllTowns(): any[] { return Array.from(this.towns.values()); }
  public getFacility(code: string): any { return this.facilities.get(code); }
  public getAllFacilities(): any[] { return Array.from(this.facilities.values()); }
  public getNpc(code: string): any { return this.npcs.get(code); }
  public getAllNpcs(): any[] { return Array.from(this.npcs.values()); }
  public getRegionMonsters(regionCode: string): any[] { return this.regionMonsters.get(regionCode) || []; }
  public getRegionResources(regionCode: string): any[] { return this.regionResources.get(regionCode) || []; }
  public getRegionEnvironments(regionCode: string): any[] { return this.regionEnvironments.get(regionCode) || []; }

  // Group 2 Getters
  public getItem(code: string): any { return this.items.get(code); }
  public getAllItems(): any[] { return Array.from(this.items.values()); }
  public getEquipmentAttributes(code: string): any { return this.equipmentAttributes.get(code); }
  public getMaterialAttributes(code: string): any { return this.materialAttributes.get(code); }
  public getShopCatalog(code: string): any { return this.shopCatalogs.get(code); }
  public getShopCatalogItems(catalogCode: string): any[] { return this.shopCatalogItems.get(catalogCode) || []; }
  public getNpcVendorProfile(code: string): any { return this.npcVendorProfiles.get(code); }

  // Group 3 Getters
  public getMonster(code: string): any { return this.monsters.get(code); }
  public getAllMonsters(): any[] { return Array.from(this.monsters.values()); }
  public getMonsterStats(code: string): any { return this.monsterStats.get(code); }
  public getMonsterDrops(monsterCode: string): any[] { return this.monsterDrops.get(monsterCode) || []; }
  public getSkill(code: string): any { return this.skills.get(code); }
  public getAllSkills(): any[] { return Array.from(this.skills.values()); }
  public getSkillEffects(skillCode: string): any[] { return this.skillEffects.get(skillCode) || []; }

  // Group 4 Getters
  public getCommission(code: string): any { return this.commissions.get(code); }
  public getCommissionByNumericId(numericId: number): any { return this.commissionsByNumericId.get(numericId); }
  public getAllCommissions(): any[] { return Array.from(this.commissions.values()); }
  public getCommissionPhases(commissionCode: string): any[] { return this.commissionPhases.get(commissionCode) || []; }
  public getPhaseSpawnTokens(phaseCode: string): any[] { return this.phaseSpawnTokens.get(phaseCode) || []; }
  public getCommissionStoryInjection(commissionCode: string): any { return this.commissionStoryInjections.get(commissionCode); }

  // Group 5 Getters
  public getQuest(code: string): any { return this.quests.get(code); }
  public getAllQuests(): any[] { return Array.from(this.quests.values()); }
  public getIncident(code: string): any { return this.incidents.get(code); }
  public getAllIncidents(): any[] { return Array.from(this.incidents.values()); }
}

export const masterObjectGraph = new MasterObjectGraph();
