import * as fs from 'fs';
import * as path from 'path';
import { ACT_ID_MAP } from '../src/domain/types/entityId';

const FLAG_REPLACEMENTS: Record<string, string> = {
  talked_to_totoro_act01: 'NPC_5004_TALKED_ACT01',
  foca_knife_deposit_paid: 'NPC_5005_KNIFE_DEPOSIT_PAID',
  foca_knife_deposit_refunded: 'NPC_5005_KNIFE_DEPOSIT_REFUNDED',
  foca_forge_armor_unlocked: 'NPC_5005_FORGE_ARMOR_UNLOCKED',
  foca_muscle_awakened: 'NPC_5005_MUSCLE_AWAKENED',
  hundredfold_forging_attempted: 'NPC_5005_HUNDREDFOLD_FORGING_ATTEMPTED',
  kaidra_magic_unlocked: 'NPC_5008_MAGIC_UNLOCKED',
  gagarai_zomi_harmonious: 'NPC_5011_5009_HARMONIOUS',
  mumu_training_unlocked: 'NPC_5013_TRAINING_UNLOCKED',
  germien_training_unlocked: 'NPC_5014_TRAINING_UNLOCKED',
  sewer_unlocked: 'TOWN_1001_SEWER_UNLOCKED',
  pigeon_hideout_unlocked: 'SYS_PIGEON_HIDEOUT_UNLOCKED',
  pigeon_hideout_closed: 'SYS_PIGEON_HIDEOUT_CLOSED',
  stir_secret_unlocked: 'SYS_STIR_SECRET_UNLOCKED',
  stir_awakened_key: 'SYS_STIR_AWAKENED_KEY',
};

// Sort replacement keys by length descending to prevent partial replacements
const sortedActKeys = Object.keys(ACT_ID_MAP).sort((a, b) => b.length - a.length);
const sortedFlagKeys = Object.keys(FLAG_REPLACEMENTS).sort((a, b) => b.length - a.length);

const TARGET_FILES = [
  'src/data/storyActs.ts',
  'src/server/db/seeds/storyActs.ts',
  'src/data/questLines.ts',
  'src/data/questLines.test.ts',
  'src/domain/story/engine.ts',
  'src/domain/story/barbary_sidequest.test.ts',
  'src/domain/story/foca_sidequest.test.ts',
  'src/domain/story/kaidra_sidequest.test.ts',
  'src/domain/story/mumu_sidequest.test.ts',
  'src/domain/story/couple_sidequest.test.ts',
  'src/domain/story/chapter1_dual_mainline.test.ts',
  'src/domain/story/chapter1_epilogue.test.ts',
  'src/domain/story/story_act0_to_act9.test.ts',
  'src/domain/story/story_multitask_resilience.test.ts',
  'src/domain/story/sidequests_and_bounds.test.ts',
  'src/domain/world/WorldRepository.ts',
  'src/domain/world/chapter1_expansion.test.ts',
  'src/domain/world/npcAffordanceEngine.ts',
  'src/domain/world/npcAffordanceEngine.test.ts',
  'src/domain/world/npcs/index.ts',
  'src/server/engine/handlers/storyHandler.ts',
  'src/server/engine/handlers/storyHandler.test.ts',
  'src/server/engine/handlers/statHandler.test.ts',
  'src/server/engine/handlers/equipHandler.test.ts',
  'src/server/routes/character.ts',
  'src/server/routes/forum.ts',
  'src/server/web/bbs.html',
  'src/server/gameData.test.ts',
  'src/server/auth_persistence.test.ts',
  'src/mobile/store/terminalStore.ts',
  'src/mobile/store/slices/storySlice.ts',
  'src/mobile/screens/ForumScreen.tsx',
  'src/mobile/components/terminal/action/TownFacilityDirectory.tsx',
  'src/mobile/components/terminal/auth/LoginModal.tsx',
  'src/mobile/App.test.ts',
  'src/mobile/webmcp/contextExtractor.ts',
];

function migrateFile(relPath: string) {
  const fullPath = path.resolve(process.cwd(), relPath);
  if (!fs.existsSync(fullPath)) {
    console.log(`[SKIP] File not found: ${relPath}`);
    return;
  }

  let content = fs.readFileSync(fullPath, 'utf-8');
  let original = content;

  // Replace act IDs using word boundaries or quote boundaries
  for (const oldAct of sortedActKeys) {
    const newAct = ACT_ID_MAP[oldAct];
    // Match 'oldAct' or "oldAct" or `oldAct` or whole identifier
    const actRegex = new RegExp(`(?<=['"\`\\b])${oldAct}(?=['"\`\\b])`, 'g');
    content = content.replace(actRegex, newAct);
  }

  // Replace flag names
  for (const oldFlag of sortedFlagKeys) {
    const newFlag = FLAG_REPLACEMENTS[oldFlag];
    const flagRegex = new RegExp(`(?<=['"\`\\b.])${oldFlag}(?=['"\`\\b])`, 'g');
    content = content.replace(flagRegex, newFlag);
  }

  if (content !== original) {
    fs.writeFileSync(fullPath, content, 'utf-8');
    console.log(`[MIGRATED] ${relPath}`);
  } else {
    console.log(`[NO_CHANGE] ${relPath}`);
  }
}

for (const f of TARGET_FILES) {
  migrateFile(f);
}

console.log('[MIGRATION_COMPLETE] 全域 actId 與 flag 移轉完畢！');
