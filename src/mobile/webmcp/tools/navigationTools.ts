import type { TerminalStore, TopTab } from '../../store/terminalStore';

const VALID_TABS: (TopTab | string)[] = ['story', 'action', 'party', 'menu', 'chat', 'forum'];

export async function executeNavigateTopTab(params: { tab: string }, store: TerminalStore): Promise<{ success: boolean; error?: string }> {
  if (!VALID_TABS.includes(params.tab as TopTab)) {
    return { success: false, error: `無效的頂部頁籤: ${params.tab}` };
  }
  store.setActiveTopTab(params.tab as TopTab);
  return { success: true };
}

export async function executeSelectTownDistrict(params: { districtId: string }, store: TerminalStore): Promise<{ success: boolean; error?: string }> {
  if (store.activeTopTab !== 'action') {
    return { success: false, error: '必須先切換至城鎮行動頁籤 (action) 方能選擇區域' };
  }
  return { success: true };
}

export async function executeEnterTownFacility(params: { facilityId: string }, store: TerminalStore): Promise<{ success: boolean; error?: string }> {
  if (store.activeTopTab !== 'action') {
    return { success: false, error: '必須先切換至城鎮行動頁籤 (action) 方能進入設施' };
  }
  return { success: true };
}
