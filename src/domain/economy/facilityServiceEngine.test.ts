import { describe, it, expect } from 'vitest';
import { executeFacilityService, FACILITY_SERVICE_RECIPES } from './facilityServiceEngine';

describe('facilityServiceEngine (Slice 22 + wiring-04)', () => {
  it('aligns npcCanonicalId to GLOSSARY.md 1.1 (NP50230, NP50220, NP50080)', () => {
    const byId = new Map(FACILITY_SERVICE_RECIPES.map((r) => [r.serviceId, r.npcCanonicalId]));
    expect(byId.get('caregiver_brew_stamina')).toBe('NP50230');
    expect(byId.get('foreman_exchange_blueprint')).toBe('NP50220');
    expect(byId.get('kaidra_refine_fairy_crystal')).toBe('NP50080');
    expect(byId.get('kaidra_refine_high_fairy_crystal')).toBe('NP50080');
    expect(byId.get('kaidra_refine_fairy_gem')).toBe('NP50080');
  });

  it('converts kakarishi herb into stamina potion via Caregiver (NP50230) without granting quest EXP', () => {
    const res = executeFacilityService('caregiver_brew_stamina', { MT21003: 3 });
    expect(res.success).toBe(true);
    expect(res.outputItemId).toBe('CS11002');
    expect(res.rewardExp).toBe(0);
    expect(res.restReductionMs).toBeGreaterThan(0);
  });

  it('converts black iron ore and stone via Foreman (NP50220) and refines 4-tier fairy media via Kaidra (NP50080)', () => {
    const foremanRes = executeFacilityService('foreman_exchange_blueprint', { MT11001: 5, MT11002: 5 });
    expect(foremanRes.success).toBe(true);
    expect(foremanRes.outputItemId).toBe('MT81001');
    expect(foremanRes.rewardExp).toBe(0);

    const kaidraRes = executeFacilityService('kaidra_refine_fairy_crystal', { MT51001: 3 });
    expect(kaidraRes.success).toBe(true);
    expect(kaidraRes.outputItemId).toBe('MT52001');
    expect(kaidraRes.rewardExp).toBe(0);

    const gemRes = executeFacilityService('kaidra_refine_fairy_gem', { MT53001: 3 });
    expect(gemRes.success).toBe(true);
    expect(gemRes.outputItemId).toBe('MT54001');
    expect(gemRes.consumedItems).toEqual([{ itemId: 'MT53001', quantity: 3 }]);
    expect(gemRes.rewardExp).toBe(0);
  });
});
