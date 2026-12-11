import { describe, it, expect } from 'vitest';
import { masterObjectGraph } from './masterObjectGraph';

describe('Slice 06 Gauntlet: Cold-Boot In-Memory Cache (MasterObjectGraph)', () => {
  it('initializes all 24 static master collections into O(1) in-memory maps', () => {
    // Geography
    expect(masterObjectGraph.getRegion('R01001')).toBeDefined();
    expect(masterObjectGraph.getTown('T01001')).toBeDefined();
    expect(masterObjectGraph.getFacility('F00101')).toBeDefined();
    expect(masterObjectGraph.getNpc('N05001')).toBeDefined();
    expect(masterObjectGraph.getRegionMonsters('R01001').length).toBeGreaterThan(0);
    expect(masterObjectGraph.getRegionResources('R01001').length).toBeGreaterThan(0);
    expect(masterObjectGraph.getRegionEnvironments('R01001').length).toBeGreaterThan(0);

    // Items & Economy
    expect(masterObjectGraph.getItem('I10001')).toBeDefined();
    expect(masterObjectGraph.getEquipmentAttributes('I10001')).toBeDefined();
    expect(masterObjectGraph.getMaterialAttributes('I20001')).toBeDefined();
    expect(masterObjectGraph.getShopCatalog('CT00101')).toBeDefined();
    expect(masterObjectGraph.getShopCatalogItems('CT00101').length).toBeGreaterThan(0);
    expect(masterObjectGraph.getNpcVendorProfile('VP05001')).toBeDefined();

    // Combat & Skills
    expect(masterObjectGraph.getMonster('M30001')).toBeDefined();
    expect(masterObjectGraph.getMonsterStats('M30001')).toBeDefined();
    expect(masterObjectGraph.getMonsterDrops('M30001').length).toBeGreaterThan(0);
    expect(masterObjectGraph.getSkill('SK10102')).toBeDefined();
    expect(masterObjectGraph.getSkillEffects('SK10102').length).toBeGreaterThan(0);

    // Commissions & Phases
    expect(masterObjectGraph.getCommission('C40001')).toBeDefined();
    expect(masterObjectGraph.getCommissionByNumericId(40001)).toBeDefined();
    expect(masterObjectGraph.getCommissionPhases('C40001').length).toBe(3);
    expect(masterObjectGraph.getPhaseSpawnTokens('CP00001').length).toBeGreaterThan(0);
    expect(masterObjectGraph.getCommissionStoryInjection('C40001')).toBeDefined();

    // Quests & Incidents
    expect(masterObjectGraph.getQuest('Q10000')).toBeDefined();
    expect(masterObjectGraph.getIncident('E50001')).toBeDefined();
  });

  it('performs O(1) query lookups in sub-millisecond execution time', () => {
    const start = performance.now();
    for (let i = 0; i < 1000; i++) {
      masterObjectGraph.getItem('I10001');
      masterObjectGraph.getCommission('C40001');
      masterObjectGraph.getNpc('N05001');
    }
    const duration = performance.now() - start;
    // 3,000 in-memory Map lookups should take less than 15ms total
    expect(duration).toBeLessThan(15);
  });
});
