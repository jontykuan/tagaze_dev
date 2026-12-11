/**
 * TAGAZE - Test Data Clear Script
 *
 * Usage:
 *   npx tsx scripts/clear_test_data.ts [--seed-accounts] [--seed-tutorials]
 *   npm run db:clear-test
 *
 * Zero-Emoji Standard compliant.
 */

import fs from 'fs';
import path from 'path';

interface ScriptOptions {
  seedAccounts: boolean;
  seedTutorials: boolean;
}

function parseArgs(): ScriptOptions {
  const args = process.argv.slice(2);
  return {
    seedAccounts: args.includes('--seed-accounts'),
    seedTutorials: args.includes('--seed-tutorials')
  };
}

async function main() {
  const options = parseArgs();
  const dataDir = path.join(process.cwd(), 'data');
  const storePath = path.join(dataDir, 'store.json');

  console.log('====================================================');
  console.log('[ACTION] TAGAZE Test Data Clear Utility Initiating...');
  console.log('====================================================');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('[NOTICE] Created missing data directory: ' + dataDir);
  }

  // Backup existing data if exists and non-empty
  if (fs.existsSync(storePath)) {
    try {
      const existingRaw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(existingRaw);
      const userCount = Object.keys(parsed.users || {}).length;
      const charCount = Object.keys(parsed.characters || {}).length;
      const postCount = Object.keys(parsed.posts || {}).length;

      console.log('[STATE] Existing Database Records:');
      console.log(`  - Users: ${userCount}`);
      console.log(`  - Characters: ${charCount}`);
      console.log(`  - Posts: ${postCount}`);

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(dataDir, `store.backup.${timestamp}.json`);
      fs.copyFileSync(storePath, backupPath);
      console.log(`[BACKUP] Snapshot saved to: ${backupPath}`);
    } catch (err) {
      console.warn('[WARNING] Failed to parse existing store.json before backup:', err);
    }
  }

  const cleanData: {
    users: Record<string, any>;
    characters: Record<string, any>;
    posts: Record<string, any>;
    replies: Record<string, any[]>;
    mails: Record<string, any[]>;
  } = {
    users: {},
    characters: {},
    posts: {},
    replies: {},
    mails: {}
  };

  if (options.seedAccounts) {
    console.log('[SEED] Generating 5 standard alpha test accounts (character-clean)...');
    for (let i = 1; i <= 5; i++) {
      const userId = `user_tester_${i}`;
      cleanData.users[userId] = {
        id: userId,
        email: `alpha_tester${i}@tagaze.internal`,
        passwordHash: 'tagaze2026',
        characterIds: [],
        createdAt: new Date().toISOString()
      };
    }
  }

  if (options.seedTutorials) {
    console.log('[SEED] Seeding official tutorials and guide posts...');
    try {
      const { OFFICIAL_TUTORIAL_POSTS } = await import('../src/data/forumTutorials');
      for (const post of OFFICIAL_TUTORIAL_POSTS) {
        cleanData.posts[post.id] = {
          ...post,
          postType: post.postType || 'guide',
          pushCount: (post as any).pushes || 0,
          booCount: 0,
          reputationRequired: 0,
          isLocked: false
        };
      }
    } catch (err) {
      console.warn('[WARNING] Could not load official tutorials for seeding:', err);
    }
  }

  // Write cleared store.json
  fs.writeFileSync(storePath, JSON.stringify(cleanData, null, 2), 'utf8');

  console.log('----------------------------------------------------');
  console.log('[COMPLETED] store.json has been reset.');
  console.log(`  - Users: ${Object.keys(cleanData.users).length}`);
  console.log(`  - Characters: ${Object.keys(cleanData.characters).length}`);
  console.log(`  - Posts: ${Object.keys(cleanData.posts).length}`);
  console.log(`  - Replies: ${Object.keys(cleanData.replies).length}`);
  console.log(`  - Mails: ${Object.keys(cleanData.mails).length}`);
  console.log('====================================================');
}

main().catch((err) => {
  console.error('[ERROR] Failed to clear test data:', err);
  process.exit(1);
});
