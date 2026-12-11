import { describe, it, expect } from 'vitest';
import { openLetterQuestItem } from './letterMailBridge';

describe('letterMailBridge (Slice 20)', () => {
  it('opens a quest letter item, dispatches SYSTEM mail, and raises openedFlag', () => {
    const res = openLetterQuestItem('QT91003');
    expect(res.success).toBe(true);
    expect(res.openedFlag).toBe('opened_herbalist_note');
    expect(res.systemMail?.canonicalId).toBe('ML00007');
    expect(res.systemMail?.category).toBe('SYSTEM');
    expect(res.systemMail?.recipient).toContain('凱德拉');
    expect(res.isDeletable).toBe(false);
  });

  it('supports canonical ID QT91001 for Qiluya letter and rejects non-letter items', () => {
    const qiluya = openLetterQuestItem('QT91001');
    expect(qiluya.success).toBe(true);
    expect(qiluya.openedFlag).toBe('opened_qiluya_letter');
    expect(qiluya.systemMail?.canonicalId).toBe('ML00005');
    expect(openLetterQuestItem('CS11001').success).toBe(false);
  });
});
