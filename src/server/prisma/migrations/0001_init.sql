-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceUuid" TEXT,
    "email" TEXT,
    "clerkUserId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "LoginAuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "deviceInfo" TEXT NOT NULL,
    "loginAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LoginAuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaymentLedger" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "amountGold" INTEGER NOT NULL,
    "amountSilver" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentLedger_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Character" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "playerName" TEXT NOT NULL,
    "gender" TEXT NOT NULL DEFAULT 'neutral',
    "race" TEXT,
    "background" TEXT,
    "isInitialized" BOOLEAN NOT NULL DEFAULT false,
    "level" INTEGER NOT NULL DEFAULT 1,
    "exp" INTEGER NOT NULL DEFAULT 0,
    "silver" INTEGER NOT NULL DEFAULT 500,
    "reputation" INTEGER NOT NULL DEFAULT 0,
    "ancientGold" INTEGER NOT NULL DEFAULT 0,
    "str" INTEGER NOT NULL DEFAULT 5,
    "agi" INTEGER NOT NULL DEFAULT 5,
    "vit" INTEGER NOT NULL DEFAULT 5,
    "int" INTEGER NOT NULL DEFAULT 5,
    "dex" INTEGER NOT NULL DEFAULT 5,
    "luk" INTEGER NOT NULL DEFAULT 5,
    "spr" INTEGER NOT NULL DEFAULT 5,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Character_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QuestAct" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "chapter" INTEGER NOT NULL DEFAULT 1,
    "orderIndex" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT
);

-- CreateTable
CREATE TABLE "DialogueNode" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "actId" TEXT NOT NULL,
    "nodeOrder" INTEGER NOT NULL,
    "speaker" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    CONSTRAINT "DialogueNode_actId_fkey" FOREIGN KEY ("actId") REFERENCES "QuestAct" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DialogueChoice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nodeId" TEXT NOT NULL,
    "choiceOrder" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "actionValue" TEXT,
    CONSTRAINT "DialogueChoice_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "DialogueNode" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CharacterActProgress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "actId" TEXT NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" DATETIME,
    CONSTRAINT "CharacterActProgress_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CharacterActProgress_actId_fkey" FOREIGN KEY ("actId") REFERENCES "QuestAct" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Region" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "regionLevel" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT '安定',
    "weather" TEXT NOT NULL DEFAULT '晴朗',
    "adventurers" INTEGER NOT NULL DEFAULT 50
);

-- CreateTable
CREATE TABLE "Facility" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "regionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "requiredAct" TEXT,
    "npcSpeaker" TEXT NOT NULL,
    "npcResponse" TEXT NOT NULL,
    CONSTRAINT "Facility_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Commission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "regionId" TEXT NOT NULL,
    "rank" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "recommendedMembers" INTEGER NOT NULL DEFAULT 4,
    "rewardSilver" INTEGER NOT NULL,
    "rewardReputation" INTEGER NOT NULL,
    "requiredAct" TEXT,
    CONSTRAINT "Commission_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "itemType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 1,
    "valueSilver" INTEGER NOT NULL DEFAULT 10,
    "physicalAtk" INTEGER NOT NULL DEFAULT 0,
    "magicAtk" INTEGER NOT NULL DEFAULT 0,
    "physicalDef" INTEGER NOT NULL DEFAULT 0,
    "magicDef" INTEGER NOT NULL DEFAULT 0,
    "extraStat" TEXT
);

-- CreateTable
CREATE TABLE "InventoryItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "isEquipped" BOOLEAN NOT NULL DEFAULT false,
    "equippedSlot" TEXT,
    CONSTRAINT "InventoryItem_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InventoryItem_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CharacterSkill" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "CharacterSkill_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GambitRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "slotIndex" INTEGER NOT NULL,
    "condition" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "GambitRule_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MailMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "rewardSilver" INTEGER NOT NULL DEFAULT 0,
    "rewardItemId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "UserMail" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "mailId" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isClaimed" BOOLEAN NOT NULL DEFAULT false,
    "claimedAt" DATETIME,
    CONSTRAINT "UserMail_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserMail_mailId_fkey" FOREIGN KEY ("mailId") REFERENCES "MailMessage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ForumPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "authorId" TEXT NOT NULL,
    "mainBoard" TEXT NOT NULL,
    "subBoard" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "postType" TEXT NOT NULL,
    "reputationMin" INTEGER NOT NULL DEFAULT 0,
    "reputationBounty" INTEGER NOT NULL DEFAULT 0,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ForumPost_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ForumReply" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "postId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "bidAmount" INTEGER,
    "escrowLocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ForumReply_postId_fkey" FOREIGN KEY ("postId") REFERENCES "ForumPost" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ForumReply_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "channel" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "regions" (
    "region_code" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "region_level" INTEGER NOT NULL DEFAULT 1,
    "climate_type" TEXT NOT NULL DEFAULT 'TEMPERATE',
    "ambient_danger_level" INTEGER NOT NULL DEFAULT 1
);

-- CreateTable
CREATE TABLE "towns" (
    "town_code" TEXT NOT NULL PRIMARY KEY,
    "region_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "is_capital" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "towns_region_code_fkey" FOREIGN KEY ("region_code") REFERENCES "regions" ("region_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "facilities_static" (
    "facility_code" TEXT NOT NULL PRIMARY KEY,
    "town_code" TEXT NOT NULL,
    "facility_type_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    CONSTRAINT "facilities_static_town_code_fkey" FOREIGN KEY ("town_code") REFERENCES "towns" ("town_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "npcs_static" (
    "npc_code" TEXT NOT NULL PRIMARY KEY,
    "facility_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "race" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "base_personality" TEXT NOT NULL,
    CONSTRAINT "npcs_static_facility_code_fkey" FOREIGN KEY ("facility_code") REFERENCES "facilities_static" ("facility_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "region_monsters" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "region_code" TEXT NOT NULL,
    "monster_code" TEXT NOT NULL,
    "spawn_weight" INTEGER NOT NULL DEFAULT 10,
    "time_of_day" TEXT NOT NULL DEFAULT 'ALL',
    CONSTRAINT "region_monsters_region_code_fkey" FOREIGN KEY ("region_code") REFERENCES "regions" ("region_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "region_resources" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "region_code" TEXT NOT NULL,
    "item_code" TEXT NOT NULL,
    "gather_difficulty" INTEGER NOT NULL DEFAULT 1,
    "yield_min" INTEGER NOT NULL DEFAULT 1,
    "yield_max" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "region_resources_region_code_fkey" FOREIGN KEY ("region_code") REFERENCES "regions" ("region_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "region_environments" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "region_code" TEXT NOT NULL,
    "environment_code" TEXT NOT NULL,
    "severity_rating" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "region_environments_region_code_fkey" FOREIGN KEY ("region_code") REFERENCES "regions" ("region_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "items_static" (
    "item_code" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "item_type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 1,
    "base_silver_value" INTEGER NOT NULL DEFAULT 10,
    "max_stack_size" INTEGER NOT NULL DEFAULT 99
);

-- CreateTable
CREATE TABLE "equipment_attributes" (
    "item_code" TEXT NOT NULL PRIMARY KEY,
    "body_slot" TEXT NOT NULL,
    "physical_atk" INTEGER NOT NULL DEFAULT 0,
    "magic_atk" INTEGER NOT NULL DEFAULT 0,
    "physical_def" INTEGER NOT NULL DEFAULT 0,
    "magic_def" INTEGER NOT NULL DEFAULT 0,
    "req_level" INTEGER NOT NULL DEFAULT 1,
    "extra_effects" TEXT
);

-- CreateTable
CREATE TABLE "material_attributes" (
    "item_code" TEXT NOT NULL PRIMARY KEY,
    "tier" INTEGER NOT NULL DEFAULT 1,
    "ecological_source" TEXT NOT NULL,
    "refinement_value" INTEGER NOT NULL DEFAULT 1
);

-- CreateTable
CREATE TABLE "shop_catalogs" (
    "catalog_code" TEXT NOT NULL PRIMARY KEY,
    "catalog_name" TEXT NOT NULL,
    "target_region_level" INTEGER NOT NULL DEFAULT 1
);

-- CreateTable
CREATE TABLE "shop_catalog_items" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "catalog_code" TEXT NOT NULL,
    "item_code" TEXT NOT NULL,
    "silver_price" INTEGER NOT NULL,
    "stock_limit" INTEGER NOT NULL DEFAULT 99,
    CONSTRAINT "shop_catalog_items_catalog_code_fkey" FOREIGN KEY ("catalog_code") REFERENCES "shop_catalogs" ("catalog_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "npc_vendor_profiles" (
    "profile_code" TEXT NOT NULL PRIMARY KEY,
    "npc_code" TEXT NOT NULL,
    "catalog_code" TEXT NOT NULL,
    "price_multiplier" REAL NOT NULL DEFAULT 1.0,
    "vendor_greeting" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "monsters_static" (
    "monster_code" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "archetype" TEXT NOT NULL,
    "tier_rank" TEXT NOT NULL,
    "behavior_pattern" TEXT NOT NULL,
    "base_exp_reward" INTEGER NOT NULL DEFAULT 10
);

-- CreateTable
CREATE TABLE "monster_stats" (
    "monster_code" TEXT NOT NULL PRIMARY KEY,
    "max_hp" INTEGER NOT NULL DEFAULT 50,
    "physical_atk" INTEGER NOT NULL DEFAULT 10,
    "physical_def" INTEGER NOT NULL DEFAULT 5,
    "speed" INTEGER NOT NULL DEFAULT 10,
    "action_gauge_rate" INTEGER NOT NULL DEFAULT 10
);

-- CreateTable
CREATE TABLE "monster_drops" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "monster_code" TEXT NOT NULL,
    "item_code" TEXT NOT NULL,
    "drop_rate_permille" INTEGER NOT NULL,
    "min_quantity" INTEGER NOT NULL DEFAULT 1,
    "max_quantity" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "monster_drops_monster_code_fkey" FOREIGN KEY ("monster_code") REFERENCES "monsters_static" ("monster_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "skills_static" (
    "skill_code" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "action_type" TEXT NOT NULL,
    "base_gauge_cost" INTEGER NOT NULL DEFAULT 20,
    "mp_cost" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "skill_effects" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "skill_code" TEXT NOT NULL,
    "effect_type" TEXT NOT NULL,
    "target_scope" TEXT NOT NULL,
    "scaling_stat" TEXT NOT NULL DEFAULT 'NONE',
    "base_value" INTEGER NOT NULL DEFAULT 0,
    "scaling_multiplier" REAL NOT NULL DEFAULT 1.0,
    "token_reward_type" TEXT,
    CONSTRAINT "skill_effects_skill_code_fkey" FOREIGN KEY ("skill_code") REFERENCES "skills_static" ("skill_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "commissions_static" (
    "commission_code" TEXT NOT NULL PRIMARY KEY,
    "numeric_id" INTEGER NOT NULL,
    "origin_town_code" TEXT NOT NULL,
    "origin_region_code" TEXT NOT NULL,
    "rank" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "recommended_members" INTEGER NOT NULL DEFAULT 2,
    "reward_silver" INTEGER NOT NULL DEFAULT 0,
    "reward_reputation" INTEGER NOT NULL DEFAULT 0,
    "reward_exp" INTEGER NOT NULL DEFAULT 0,
    "is_repeatable" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "commission_phases" (
    "phase_code" TEXT NOT NULL PRIMARY KEY,
    "commission_code" TEXT NOT NULL,
    "phase_step" INTEGER NOT NULL,
    "phase_name" TEXT NOT NULL,
    "phase_type" TEXT NOT NULL,
    "phase_region_code" TEXT NOT NULL,
    "ticks_count" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "commission_phases_commission_code_fkey" FOREIGN KEY ("commission_code") REFERENCES "commissions_static" ("commission_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "phase_spawn_tokens" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "phase_code" TEXT NOT NULL,
    "token_kind" TEXT NOT NULL,
    "entity_ref_code" TEXT,
    "display_label" TEXT NOT NULL,
    "is_revealed" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "phase_spawn_tokens_phase_code_fkey" FOREIGN KEY ("phase_code") REFERENCES "commission_phases" ("phase_code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "commission_story_injections" (
    "commission_code" TEXT NOT NULL PRIMARY KEY,
    "is_one_time_story" BOOLEAN NOT NULL DEFAULT true,
    "required_quest_code" TEXT,
    "companion_npc_code" TEXT,
    "coaching_rules" TEXT
);

-- CreateTable
CREATE TABLE "quests_static" (
    "quest_code" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "prereq_quest_code" TEXT,
    "reward_silver" INTEGER NOT NULL DEFAULT 0,
    "reward_reputation" INTEGER NOT NULL DEFAULT 0,
    "reward_exp" INTEGER NOT NULL DEFAULT 0,
    "script_file_path" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "incidents_static" (
    "incident_code" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "archetype" TEXT NOT NULL,
    "base_trigger_weight" INTEGER NOT NULL DEFAULT 10,
    "target_region_code" TEXT NOT NULL,
    "script_file_path" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Party" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leaderId" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'recruiting',
    "captainDominantBias" TEXT NOT NULL DEFAULT 'CAUTIOUS',
    "ruleJson" TEXT NOT NULL,
    "membersJson" TEXT NOT NULL,
    "pendingApplicantsJson" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MissionSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partyId" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "currentTick" INTEGER NOT NULL DEFAULT 0,
    "maxTicks" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "poolTokensJson" TEXT NOT NULL DEFAULT '[]',
    "logsJson" TEXT NOT NULL DEFAULT '[]',
    "settlementMarkersJson" TEXT,
    "restUntil" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastTickAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MissionSession_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "Party" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VotingEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "missionSessionId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "optionsJson" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'voting',
    "captainDominantBias" TEXT,
    "resolvedOptionId" TEXT,
    "votedCharacterIdsJson" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" DATETIME NOT NULL,
    CONSTRAINT "VotingEvent_missionSessionId_fkey" FOREIGN KEY ("missionSessionId") REFERENCES "MissionSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_deviceUuid_key" ON "User"("deviceUuid");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_clerkUserId_key" ON "User"("clerkUserId");

-- CreateIndex
CREATE UNIQUE INDEX "Character_userId_key" ON "Character"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CharacterActProgress_characterId_actId_key" ON "CharacterActProgress"("characterId", "actId");

-- CreateIndex
CREATE UNIQUE INDEX "commissions_static_numeric_id_key" ON "commissions_static"("numeric_id");

-- CreateIndex
CREATE INDEX "MissionSession_partyId_idx" ON "MissionSession"("partyId");

-- CreateIndex
CREATE INDEX "MissionSession_status_idx" ON "MissionSession"("status");

-- CreateIndex
CREATE INDEX "VotingEvent_missionSessionId_idx" ON "VotingEvent"("missionSessionId");

-- CreateIndex
CREATE INDEX "VotingEvent_status_idx" ON "VotingEvent"("status");

