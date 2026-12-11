/**
 * TAGAZE Database Seeding CLI Script
 * Connects to PostgreSQL (tagaze-postgres-db) or executes in-memory DB seed.
 * 
 * Usage:
 *   npx tsx scripts/seed_database.ts
 */

import {
  SEEDED_QUEST_ACTS,
  SEEDED_REGIONS,
  SEEDED_FACILITIES,
  SEEDED_COMMISSIONS,
  SEEDED_ITEMS,
  SEEDED_MAILS
} from '../src/server/db/gameData';
import { gameDataRepo } from '../src/server/db/repository';

async function main() {
  console.log('====================================================');
  console.log('[PACKAGE] TAGAZE Master Game Data Seeder Initiating...');
  console.log('====================================================');

  console.log(`[1/6] Seeding Story Acts: ${SEEDED_QUEST_ACTS.length} Acts loaded (Act 00 ~ 09).`);
  console.log(`[2/6] Seeding Regions: ${SEEDED_REGIONS.length} World Map Regions loaded.`);
  console.log(`[3/6] Seeding Facilities: ${SEEDED_FACILITIES.length} Town Facilities & NPCs loaded.`);
  console.log(`[4/6] Seeding Commissions: ${SEEDED_COMMISSIONS.length} Tavern Commissions loaded.`);
  console.log(`[5/6] Seeding Items: ${SEEDED_ITEMS.length} Weapons, Armors, Potions & Materials loaded.`);
  console.log(`[6/6] Seeding Mails: ${SEEDED_MAILS.length} System Announcement & Welcome Mails loaded.`);

  gameDataRepo.seedDefaults();

  console.log('----------------------------------------------------');
  console.log('[SUCCESS] All 6 Master Game Data Domains successfully seeded into Repository!');
  console.log('====================================================');
}

main().catch((err) => {
  console.error('[FAIL] Seeding failed:', err);
  process.exit(1);
});
