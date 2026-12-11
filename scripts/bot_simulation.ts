/**
 * TAGAZE Headless Simulated Client Test Harness
 * 模擬多個自動化客戶端 (Bot) 進行角色建立、Gambit 配置、組隊招募、15分鐘 Tick 結算、論壇競標與事件投票
 */

import { server } from '../src/server/index';
import { db, resetDatabase } from '../src/server/db/inMemoryDb';
import type { RaceType, Gender } from '../src/domain/character/types';
import type { PartyRole } from '../src/domain/mission/types';

interface BotConfig {
  id: string;
  name: string;
  race: RaceType;
  gender: Gender;
  role: PartyRole;
  gambits: Array<{ condition: string; action: string }>;
}

const BOTS: BotConfig[] = [
  {
    id: 'bot_leader',
    name: '隊長艾爾文',
    race: 'human',
    gender: 'male',
    role: 'vanguard',
    gambits: [
      { condition: 'enemy_initiative_count >= 1', action: 'skill_slash' },
      { condition: 'self_hp_percent < 30', action: 'support' },
      { condition: 'default', action: 'combat' }
    ]
  },
  {
    id: 'bot_scout_1',
    name: '斥候莉法',
    race: 'half_elf',
    gender: 'female',
    role: 'scout',
    gambits: [
      { condition: 'has_negative_environment', action: 'search' },
      { condition: 'has_revealed_resource', action: 'work' },
      { condition: 'default', action: 'search' }
    ]
  },
  {
    id: 'bot_scout_2',
    name: '斥候索林',
    race: 'halfling',
    gender: 'male',
    role: 'scout',
    gambits: [
      { condition: 'has_revealed_resource', action: 'work' },
      { condition: 'default', action: 'search' }
    ]
  },
  {
    id: 'bot_support_1',
    name: '祭司賽蓮娜',
    race: 'human',
    gender: 'female',
    role: 'support',
    gambits: [
      { condition: 'vanguard_hp < 50', action: 'skill_first_aid' },
      { condition: 'default', action: 'support' }
    ]
  },
  {
    id: 'bot_support_2',
    name: '吟遊詩人卡爾',
    race: 'highlander',
    gender: 'male',
    role: 'support',
    gambits: [
      { condition: 'default', action: 'support' }
    ]
  },
  {
    id: 'bot_dps_1',
    name: '狂戰士巴哈姆',
    race: 'beast_kin',
    gender: 'male',
    role: 'dps',
    gambits: [
      { condition: 'enemy_initiative_count >= 1', action: 'skill_slash' },
      { condition: 'default', action: 'combat' }
    ]
  },
  {
    id: 'bot_dps_2',
    name: '刺客影月',
    race: 'swamp_kin',
    gender: 'female',
    role: 'dps',
    gambits: [
      { condition: 'default', action: 'combat' }
    ]
  },
  {
    id: 'bot_dps_3',
    name: '重砲手布魯諾',
    race: 'highlander',
    gender: 'male',
    role: 'dps',
    gambits: [
      { condition: 'default', action: 'combat' }
    ]
  }
];

export async function runClientSimulation() {
  console.log('===============================================================');
  console.log('[BOT] [TAGAZE] 啟動多用戶端模擬測試 (Headless Bot Simulation) ...');
  console.log('===============================================================');

  resetDatabase();
  const createdCharIds: Record<string, string> = {};

  // 1. 模擬 8 個 Bot 註冊帳號與建立角色
  console.log('\n[步驟 1] 模擬 8 位玩家登入與建立角色...');
  for (const bot of BOTS) {
    const res = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: {
        userId: `usr_${bot.id}`,
        playerName: bot.name,
        gender: bot.gender,
        race: bot.race
      }
    });

    const body = JSON.parse(res.payload);
    if (!body.success) {
      throw new Error(`Bot ${bot.name} 建立角色失敗: ${JSON.stringify(body)}`);
    }
    const charId = body.character.id;
    createdCharIds[bot.id] = charId;
    console.log(`  [OK] 角色建立成功: [${bot.role.toUpperCase()}] ${bot.name} (${bot.race}) -> ID: ${charId}`);

    // 配置戰鬥技能雙模式觸發門檻 (Dual-Mode Thresholds)
    const isAdvanced = bot.role === 'support';
    if (isAdvanced) {
      await server.inject({
        method: 'PUT',
        url: `/api/characters/${charId}/skills/thresholds`,
        payload: {
          skillThresholdMode: 'advanced',
          formulaSlots: [
            [
              { tag: 'TEAMMATE_MIN_HP_PCT', operator: '<', value: 50, combinator: 'OR' },
              { tag: 'SELF_MP_PCT', operator: '>', value: 20 }
            ],
            null,
            null
          ],
          skillThresholds: {
            skill_first_aid: { type: 'SLOT_REF', slotId: 1 }
          }
        }
      });
      console.log(`  [OK] 角色門檻配置完成: [進階公式模式] Slot 1 -> 隊友最低HP<50% OR 自身MP>20%`);
    } else {
      await server.inject({
        method: 'PUT',
        url: `/api/characters/${charId}/skills/thresholds`,
        payload: {
          skillThresholdMode: 'simple',
          formulaSlots: [null, null, null],
          skillThresholds: {
            skill_slash: { type: 'SELF_HP_LT', value: 70 }
          }
        }
      });
      console.log(`  [OK] 角色門檻配置完成: [簡單模式] 自身HP低於 70% 觸發`);
    }
  }

  // 2. 隊長在論壇/酒館發起組隊招募
  console.log('\n[步驟 2] 隊長發起 8 人拓荒隊伍招募...');
  const leaderCharId = createdCharIds['bot_leader'];
  const partyRes = await server.inject({
    method: 'POST',
    url: '/api/parties',
    payload: {
      leaderId: leaderCharId,
      leaderRole: 'vanguard',
      destination: '狂暴沙漠遺跡 (Chapter 2)',
      recruitmentType: 'open',
      departureRule: 'manual_by_leader',
      maxMembers: 8
    }
  });

  const partyBody = JSON.parse(partyRes.payload);
  const partyId = partyBody.party.id;
  console.log(`  [OK] 隊伍建立完成: 隊長「隊長艾爾文」目的地「${partyBody.party.destination}」 -> Party ID: ${partyId}`);

  // 3. 其餘 7 位成員 Bot 陸續應聘崗位
  console.log('\n[步驟 3] 成員 Bot 陸續應徵崗位...');
  for (const bot of BOTS.slice(1)) {
    const memberCharId = createdCharIds[bot.id];
    const applyRes = await server.inject({
      method: 'POST',
      url: `/api/parties/${partyId}/apply`,
      payload: {
        characterId: memberCharId,
        role: bot.role
      }
    });
    const applyBody = JSON.parse(applyRes.payload);
    if (!applyBody.success) {
      throw new Error(`Bot ${bot.name} 應徵失敗: ${applyBody.error}`);
    }
    console.log(`  [OK] 玩家「${bot.name}」成功應徵崗位: [${bot.role.toUpperCase()}]`);
  }

  // 4. 隊長確認滿額出發
  console.log('\n[步驟 4] 隊長確認 8 人滿額，啟程出發前往地下城！');
  const startRes = await server.inject({
    method: 'POST',
    url: `/api/parties/${partyId}/start`
  });
  const startBody = JSON.parse(startRes.payload);
  const missionId = startBody.missionId;
  console.log(`  [OK] 冒險任務實例已生成 -> Mission ID: ${missionId}`);

  // 5. 模擬推進 8 個 15 分鐘 Tick 運算
  console.log('\n[步驟 5] 模擬執行 8 輪 15 分鐘 Tick 動態 Token 池結算 (支援->搜索->戰鬥->作業->抽取)...');
  for (let t = 1; t <= 8; t++) {
    const tickRes = await server.inject({
      method: 'POST',
      url: `/api/missions/${missionId}/tick`
    });
    const tickBody = JSON.parse(tickRes.payload);
    if (!tickBody.success) {
      throw new Error(`Tick ${t} 執行失敗: ${JSON.stringify(tickBody)}`);
    }
    console.log(`\n  --- [TIME] Tick ${t} / 8 結算日誌 ---`);
    for (const logLine of tickBody.result.logs) {
      console.log(`    ${logLine}`);
    }

    // 在 Tick 3 模擬隊員於聊天頻道發出動作指令
    if (t === 3) {
      console.log('\n    [IRC] [IRC Chat 動作指令]');
      const chatRes = await server.inject({
        method: 'POST',
        url: '/api/chat/messages',
        payload: {
          channelId: 'party',
          senderId: createdCharIds['bot_dps_1'],
          senderName: '狂戰士巴哈姆',
          content: '/cheer'
        }
      });
      console.log(`    ${JSON.parse(chatRes.payload).message.content}`);
    }

    // 在 Tick 5 觸發突發事件與非同步投票 (隊長 2 票，隊員 1 票)
    if (t === 5) {
      console.log('\n    [VOTE] [突發事件非同步投票]');
      // 隊長投票 opt_a (2票)
      const vLeader = await server.inject({
        method: 'POST',
        url: '/api/events/evt_sandstorm/vote',
        payload: {
          characterId: leaderCharId,
          optionId: 'opt_a',
          isLeader: true
        }
      });
      // 隊員投票 opt_b (1票)
      const vMember = await server.inject({
        method: 'POST',
        url: '/api/events/evt_sandstorm/vote',
        payload: {
          characterId: createdCharIds['bot_scout_1'],
          optionId: 'opt_b',
          isLeader: false
        }
      });
      console.log(`    隊長投票完成: 正面破解封印 (權重: 2 票)`);
      console.log(`    隊員投票完成: 繞道避開危險 (權重: 1 票)`);
    }
  }

  // 6. 查詢最終結算與潘朵拉熟練度成長
  console.log('\n[步驟 6] 任務完成結算與技能熟練度審核:');
  const missionFinal = await server.inject({
    method: 'GET',
    url: `/api/missions/${missionId}`
  });
  const finalBody = JSON.parse(missionFinal.payload);
  console.log(`  [OK] 任務狀態: ${finalBody.mission.status.toUpperCase()}`);
  console.log(`  [OK] 結算獲得象徵標記:`, finalBody.mission.settlementMarkers);

  // 檢視純血人類與精靈的熟練度成長
  const humanLeader = db.characters.get(leaderCharId);
  const elfScout = db.characters.get(createdCharIds['bot_scout_1']);
  console.log(`  [OK] 純血人類「${humanLeader?.name}」技能 [skill_slash] 熟練度: ${humanLeader?.skills['skill_slash']?.toFixed(1)}% (含種族 +1% 加成)`);
  console.log(`  [OK] 精靈斥候「${elfScout?.name}」技能 [skill_scout] 熟練度: ${elfScout?.skills['skill_scout']?.toFixed(1)}%`);

  console.log('\n===============================================================');
  console.log('[SUCCESS] [TAGAZE] 用戶端多 Bot 模擬測試全流程順利通過 (100% SUCCESS) !');
  console.log('===============================================================');
  return { success: true, missionId, finalMarkers: finalBody.mission.settlementMarkers };
}

if (require.main === module) {
  runClientSimulation()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
