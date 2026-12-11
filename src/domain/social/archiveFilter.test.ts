import { describe, it, expect } from 'vitest';
import { ArchiveFilter, ArchiveEntry } from './archiveFilter';

describe('ArchiveFilter (Slice 8 - Read-only Archive Filtering by Sight)', () => {
  const masterData: ArchiveEntry[] = [
    { id: 'sk_heavy_strike', name: '重擊', category: 'skill' },
    { id: 'sk_meteor', name: '隕石術', category: 'skill' },
    { id: 'item_sword', name: '短劍', category: 'item' }
  ];

  it('filters master data to only include entries present in unlockedArchiveIds', () => {
    const unlocked = new Set<string>(['sk_heavy_strike', 'item_sword']);
    const visible = ArchiveFilter.filterVisible(masterData, unlocked);

    expect(visible.length).toBe(2);
    expect(visible.map(v => v.id)).toEqual(['sk_heavy_strike', 'item_sword']);
    expect(visible.some(v => v.id === 'sk_meteor')).toBe(false);
  });
});
