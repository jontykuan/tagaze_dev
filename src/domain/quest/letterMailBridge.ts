import { findMasterItem } from '../../data/items';
import { SEEDED_MAILS, MasterMail } from '../../data/mails';

export interface LetterOpenResult {
  success: boolean;
  openedFlag: string | null;
  systemMail: MasterMail | null;
  isDeletable: boolean;
}

export function openLetterQuestItem(itemId: string): LetterOpenResult {
  const item = findMasterItem(itemId);
  if (!item || item.itemType !== 'QUEST' || !item.openedFlag || !item.mailId) {
    return { success: false, openedFlag: null, systemMail: null, isDeletable: true };
  }
  const mail = SEEDED_MAILS.find(m => m.id === item.mailId || m.canonicalId === item.mailId || m.slug === item.mailId) || null;
  if (!mail) return { success: false, openedFlag: null, systemMail: null, isDeletable: true };
  return { success: true, openedFlag: item.openedFlag, systemMail: mail, isDeletable: mail.category !== 'SYSTEM' };
}
