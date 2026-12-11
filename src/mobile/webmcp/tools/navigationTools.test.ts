import { describe, it, expect, beforeEach } from 'vitest';
import { executeNavigateTopTab, executeSelectTownDistrict, executeEnterTownFacility } from './navigationTools';
import { terminalStore } from '../../store/terminalStore';

describe('Slice 03: Human Traversal Navigation Tools Specification', () => {
  beforeEach(() => {
    terminalStore.reset();
    terminalStore.setAppScreen('game');
  });

  it('should navigate top tabs sequentially and reject invalid tab names', async () => {
    const res = await executeNavigateTopTab({ tab: 'action' }, terminalStore);
    expect(res.success).toBe(true);
    expect(terminalStore.activeTopTab).toBe('action');

    const invalid = await executeNavigateTopTab({ tab: 'invalid_tab' }, terminalStore);
    expect(invalid.success).toBe(false);
    expect(invalid.error).toContain('無效的頂部頁籤');
  });

  it('should allow entering facility only when activeTopTab is action', async () => {
    terminalStore.setActiveTopTab('menu');

    const blocked = await executeEnterTownFacility({ facilityId: 'facility_central_blacksmith' }, terminalStore);
    expect(blocked.success).toBe(false);
    expect(blocked.error).toContain('必須先切換至城鎮行動頁籤');

    terminalStore.setActiveTopTab('action');
    const success = await executeEnterTownFacility({ facilityId: 'facility_central_blacksmith' }, terminalStore);
    expect(success.success).toBe(true);
  });
});
