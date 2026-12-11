import { describe, it, expect } from 'vitest';
import { validateMasterMail } from './mailValidator';
import { SEEDED_MAILS } from '../../data/mails';

describe('Slice 18: Email Inbox Schema & 1-Item / 10,000 Silver Cap Validator', () => {
  it('validates email headers, single item limit, and 10,000 silver cap', () => {
    const validMail = {
      id: 'ML0001',
      title: '新人冒險者啟程資助',
      subject: '新人冒險者啟程資助',
      sender: '公會事務局',
      recipient: '冒險者',
      content: '歡迎來到聖都安迦羅！',
      category: 'SYSTEM' as const,
      attachedItemId: 'CS90001',
      rewardSilver: 500,
      rewardItemIds: ['CS90001']
    };
    expect(validateMasterMail(validMail).isValid).toBe(true);

    const overSilverMail = { ...validMail, rewardSilver: 15000 };
    expect(validateMasterMail(overSilverMail).isValid).toBe(false);

    const multiItemMail = { ...validMail, rewardItemIds: ['CS11001', 'CS11003'] };
    expect(validateMasterMail(multiItemMail).isValid).toBe(false);
  });

  it('verifies all SEEDED_MAILS comply with 1-item and 10,000 silver limit', () => {
    for (const mail of SEEDED_MAILS) {
      expect(validateMasterMail(mail).isValid).toBe(true);
    }
    const welcome = SEEDED_MAILS.find(m => m.id === 'ML00001' || m.canonicalId === 'ML00001' || (m as any).slug === 'mail_welcome_01');
    expect(welcome?.rewardItemIds).toEqual(['CS90001']);
  });
});
