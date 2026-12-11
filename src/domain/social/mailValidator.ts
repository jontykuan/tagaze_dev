import { MasterMail } from '../../data/mails';

export const MAX_MAIL_SILVER = 10000;

export function validateMasterMail(mail: MasterMail): { isValid: boolean; reason?: string } {
  if (!mail.subject || !mail.sender || !mail.recipient || !mail.content) {
    return { isValid: false, reason: 'MISSING_HEADERS' };
  }
  if (mail.rewardSilver < 0 || mail.rewardSilver > MAX_MAIL_SILVER) {
    return { isValid: false, reason: 'SILVER_CAP_EXCEEDED' };
  }
  if (mail.rewardItemIds.length > 1) {
    return { isValid: false, reason: 'MAX_ONE_ITEM_PER_MAIL' };
  }
  return { isValid: true };
}
