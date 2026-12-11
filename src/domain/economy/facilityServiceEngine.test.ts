import { describe, it, expect } from 'vitest';
import { executeFacilityService } from './facilityServiceEngine';

describe('facilityServiceEngine (Slice 22)', () => {
  it('converts kakarishi herb into stamina potion via Caregiver (NP05023) without granting quest EXP', () => {
    const res = executeFacilityService('caregiver_brew_stamina', { MT21003: 3 });
    expect(res.success).toBe(true);
    expect(res.outputItemId).toBe('CS11002');
    expect(res.rewardExp).toBe(0);
    expect(res.restReductionMs).toBeGreaterThan(0);
  });

  it('converts black iron ore and stone into blueprint via Foreman (NP05022) and refines fairy dust via Kaidra (NP05008)', () => {
    const foremanRes = executeFacilityService('foreman_exchange_blueprint', { MT11001: 5, MT11002: 5 });
    expect(foremanRes.success).toBe(true);
    expect(foremanRes.outputItemId).toBe('MT81001');
    expect(foremanRes.rewardExp).toBe(0);

    const kaidraRes = executeFacilityService('kaidra_refine_fairy_crystal', { MT51001: 3 });
    expect(kaidraRes.success).toBe(true);
    expect(kaidraRes.outputItemId).toBe('MT52001');
    expect(kaidraRes.rewardExp).toBe(0);
  });
});
