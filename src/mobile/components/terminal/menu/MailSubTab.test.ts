import { describe, it, expect } from 'vitest';
import { SEEDED_MAILS } from '../../../../data/mails';
import { findMasterItem } from '../../../../data/items';

describe('MailSubTab Email Schema & System Mail Non-Deletable Protection (Slice 26)', () => {
  it('verifies all mails provide subject, sender, recipient, content, <= 1 attachment, and <= 10,000 silver', () => {
    for (const m of SEEDED_MAILS) {
      expect(m.subject.length).toBeGreaterThan(0);
      expect(m.sender.length).toBeGreaterThan(0);
      expect(m.recipient.length).toBeGreaterThan(0);
      expect(m.content.length).toBeGreaterThan(0);
      expect(m.rewardItemIds.length).toBeLessThanOrEqual(1);
      expect(m.rewardSilver).toBeLessThanOrEqual(10000);
      if (m.attachedItemId) {
        expect(findMasterItem(m.attachedItemId)).toBeDefined();
      }
    }
  });

  it('marks opened letter mails as SYSTEM category for permanent retention', () => {
    const kementaMail = SEEDED_MAILS.find(m => m.canonicalId === 'ML00006' || m.canonicalId === 'ML0006');
    const herbalistMail = SEEDED_MAILS.find(m => m.canonicalId === 'ML00007' || m.canonicalId === 'ML0007');
    expect(kementaMail?.category).toBe('SYSTEM');
    expect(herbalistMail?.category).toBe('SYSTEM');
  });
});
