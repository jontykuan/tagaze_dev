export const DYNAMIC_WIPEABLE_TABLES = new Set([
  'users',
  'user_sessions',
  'characters',
  'character_progress',
  'character_equipment',
  'character_inventory',
  'character_skills',
  'character_formula_slots',
  'character_quest_records',
  'user_mails',
  'auction_lots',
  'auction_bids',
  'irc_chat_logs'
]);

export function isWipeableTable(tableName: string): boolean {
  return DYNAMIC_WIPEABLE_TABLES.has(tableName);
}

export const WHITELISTED_EMAIL_DOMAINS = ['@tagaze.internal'];
export const EXPLICIT_WHITELIST_EMAILS = new Set<string>([
  'alpha_tester1@tagaze.internal',
  'alpha_tester2@tagaze.internal',
  'alpha_tester3@tagaze.internal',
  'alpha_tester4@tagaze.internal',
  'alpha_tester5@tagaze.internal',
  'kuan02050323@gmail.com'
]);

export function isUserWhitelisted(email: string): boolean {
  if (!email) return false;
  const lower = email.toLowerCase().trim();
  if (EXPLICIT_WHITELIST_EMAILS.has(lower)) return true;
  return WHITELISTED_EMAIL_DOMAINS.some(domain => lower.endsWith(domain));
}
