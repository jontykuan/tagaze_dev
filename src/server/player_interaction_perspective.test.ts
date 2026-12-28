import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fastify, { FastifyInstance } from 'fastify';
import { chatRoutes, resetRateTracker } from './routes/chat';
import { forumRoutes } from './routes/forum';
import { missionRoutes } from './routes/mission';
import { db, resetDatabase } from './db/inMemoryDb';
import { fileDb } from './db/fileDb';

describe('[端對端玩家互動驗證] Player Interaction & Social Perspective Test Suite', () => {
  let server: FastifyInstance;

  beforeEach(async () => {
    resetDatabase();
    resetRateTracker();
    server = fastify({ logger: false });
    await server.register(chatRoutes);
    await server.register(forumRoutes);
    await server.register(missionRoutes);
    await server.ready();

    // 建立種子角色：索恩 (Thorne), 席琳娜 (Celine), 庫爾特 (Kurt), 巴哈姆 (Baham)
    db.characters.set('char_thorne', {
      id: 'char_thorne',
      name: '索恩',
      race: 'human',
      background: 'commoner',
      level: 3,
      skills: {},
      silver: 1000,
      flags: {
        pigeon_hideout_unlocked: true // 情報商人旗標
      }
    } as any);

    db.characters.set('char_celine', {
      id: 'char_celine',
      name: '席琳娜',
      race: 'elf',
      background: 'commoner',
      level: 2,
      skills: {},
      silver: 500,
      flags: {} // 普通玩家，無機密情報旗標
    } as any);

    db.characters.set('char_kurt', {
      id: 'char_kurt',
      name: '庫爾特',
      race: 'human',
      background: 'commoner',
      level: 4,
      skills: {},
      silver: 800,
      flags: {
        stir_secret_unlocked: true // 斯提爾地下黑市旗標
      }
    } as any);

    db.characters.set('char_baham', {
      id: 'char_baham',
      name: '巴哈姆',
      race: 'dwarf',
      background: 'commoner',
      level: 15,
      skills: {},
      silver: 3000,
      flags: {}
    } as any);

    // fileDb 同步角色供論壇權限判讀
    fileDb.saveCharacter(db.characters.get('char_thorne') as any);
    fileDb.saveCharacter(db.characters.get('char_celine') as any);
    fileDb.saveCharacter(db.characters.get('char_kurt') as any);
    fileDb.saveCharacter(db.characters.get('char_baham') as any);
  });

  afterEach(async () => {
    await server.close();
  });

  // ==========================================
  // 1. 對話測試 (Chat & Communication)
  // ==========================================
  describe('1. 酒館大廳與多頻道對話測試 (Chat & Multi-Channel Perspective)', () => {
    it('玩家在同一個城鎮大廳 (town) 的對話彼此相通可見', async () => {
      // 玩家 A (索恩) 在城鎮大廳發送交易發言
      const sendRes = await server.inject({
        method: 'POST',
        url: '/api/chat/messages',
        payload: {
          channelId: 'town',
          senderId: 'char_thorne',
          senderName: '索恩',
          content: '[交易] 出清粗木圓盾，換取解毒草！'
        }
      });
      expect(sendRes.statusCode).toBe(200);
      const sendBody = JSON.parse(sendRes.payload);
      expect(sendBody.success).toBe(true);
      expect(sendBody.message.content).toContain('出清粗木圓盾');

      // 玩家 B (席琳娜) 檢視同一個城鎮大廳頻道
      const getRes = await server.inject({
        method: 'GET',
        url: '/api/chat/messages?channel=town'
      });
      expect(getRes.statusCode).toBe(200);
      const getBody = JSON.parse(getRes.payload);
      
      const thorneMsg = getBody.messages.find((m: any) => m.senderId === 'char_thorne');
      expect(thorneMsg).toBeDefined();
      expect(thorneMsg.senderName).toBe('索恩');
      expect(thorneMsg.content).toBe('[交易] 出清粗木圓盾，換取解毒草！');
      expect(thorneMsg.channelId).toBe('town');
    });

    it('隊伍內部頻道 (party) 與大廳隔離，非隊伍成員在大廳無法看到內部戰術對話', async () => {
      // 玩家 A (索恩) 在 party 頻道發布內部戰術指令
      await server.inject({
        method: 'POST',
        url: '/api/chat/messages',
        payload: {
          channelId: 'party',
          senderId: 'char_thorne',
          senderName: '索恩',
          content: '[戰術] 後衛成員保留 SP，第二回合施放群體護盾'
        }
      });

      // 玩家 B (席琳娜) 檢視 town 頻道，斷言絕對看不到 party 頻道的內部戰術
      const townRes = await server.inject({
        method: 'GET',
        url: '/api/chat/messages?channel=town'
      });
      const townBody = JSON.parse(townRes.payload);
      const leakedMsg = townBody.messages.find((m: any) => m.content.includes('[戰術] 後衛成員保留 SP'));
      expect(leakedMsg).toBeUndefined();

      // 查詢 party 頻道方可檢索隊伍對話
      const partyRes = await server.inject({
        method: 'GET',
        url: '/api/chat/messages?channel=party'
      });
      const partyBody = JSON.parse(partyRes.payload);
      expect(partyBody.messages.some((m: any) => m.content.includes('[戰術] 後衛成員保留 SP'))).toBe(true);
    });

    it('玩家短時間密集發言觸發頻率限制 (10 則/30 秒防洗版保護)', async () => {
      // 連續發送 10 則訊息（視為正常極限）
      for (let i = 1; i <= 10; i++) {
        const res = await server.inject({
          method: 'POST',
          url: '/api/chat/messages',
          payload: {
            channelId: 'town',
            senderId: 'char_thorne',
            senderName: '索恩',
            content: `密集測試訊息 ${i}`
          }
        });
        expect(res.statusCode).toBe(200);
      }

      // 發送第 11 則訊息，觸發速率限制並回傳 429
      const overflowRes = await server.inject({
        method: 'POST',
        url: '/api/chat/messages',
        payload: {
          channelId: 'town',
          senderId: 'char_thorne',
          senderName: '索恩',
          content: '第 11 則溢出刷屏訊息'
        }
      });
      expect(overflowRes.statusCode).toBe(429);
      const errBody = JSON.parse(overflowRes.payload);
      expect(errBody.error).toContain('已達發送訊息上限');
    });
  });

  // ==========================================
  // 2. 論壇測試 (BBS Forum & Permissions)
  // ==========================================
  describe('2. 論壇看板與權限閱覽測試 (Forum & BBS Perspective)', () => {
    it('公開看板發文後，其他冒險者在論壇中可即時看見並參與回覆', async () => {
      // 索恩在公開委託看板發文
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/forum/posts',
        payload: {
          boardId: 'base_commissions',
          title: '[招募] 尋找前鋒討伐安迦羅平原猛獸',
          content: '今晚於酒館集結，誠徵前鋒與游擊隊友。',
          authorId: 'char_thorne',
          authorName: '索恩'
        }
      });
      expect(createRes.statusCode).toBe(200);
      const post = JSON.parse(createRes.payload).post;

      // 席琳娜開啟公開看板，確認列表中呈現索恩的文章
      const listRes = await server.inject({
        method: 'GET',
        url: '/api/forum/boards/base_commissions/posts'
      });
      expect(listRes.statusCode).toBe(200);
      const listBody = JSON.parse(listRes.payload);
      const foundPost = listBody.posts.find((p: any) => p.id === post.id);
      expect(foundPost).toBeDefined();
      expect(foundPost.title).toBe('[招募] 尋找前鋒討伐安迦羅平原猛獸');
      expect(foundPost.authorName).toBe('索恩');

      // 席琳娜回覆文章
      const replyRes = await server.inject({
        method: 'POST',
        url: `/api/forum/posts/${post.id}/reply`,
        payload: {
          content: '我是席琳娜，擅長治療與輔助，申請入隊！',
          authorId: 'char_celine',
          authorName: '席琳娜'
        }
      });
      expect(replyRes.statusCode).toBe(200);

      // 索恩檢視文章詳情，確認席琳娜的回覆已列於討論串中
      const detailRes = await server.inject({
        method: 'GET',
        url: `/api/forum/posts/${post.id}`
      });
      const detailBody = JSON.parse(detailRes.payload);
      expect(detailBody.replies.some((r: any) => r.authorName === '席琳娜')).toBe(true);
    });

    it('機密地下看板 (斯提爾) 權限門禁：無權限玩家視角完全不可見 (404)，有權限玩家正常閱讀', async () => {
      // 索恩在斯提爾地下看板發布機密情報
      const secretRes = await server.inject({
        method: 'POST',
        url: '/api/forum/posts',
        payload: {
          boardId: 'stir_underground',
          title: '[機密] 關於黑市拍賣行的最新動向',
          content: '本週即將釋出未鑑定的古代儀杖。',
          authorId: 'char_thorne',
          authorName: '索恩'
        }
      });
      expect(secretRes.statusCode).toBe(200);

      // 席琳娜 (無機密旗標) 嘗試讀取斯提爾看板文章
      const celineRes = await server.inject({
        method: 'GET',
        url: '/api/forum/boards/stir_underground/posts?characterId=char_celine'
      });
      // 席琳娜視角：看板不存在 (404 Not Found)
      expect(celineRes.statusCode).toBe(404);

      // 庫爾特 (持有 stir_secret_unlocked: true) 以 Bearer 身分讀取斯提爾看板
      const prevKeys = process.env.VALID_AGENT_KEYS;
      process.env.VALID_AGENT_KEYS = 'test_kurt_stir_key';
      let kurtRes: any;
      try {
        const kurtChar = fileDb.getCharacterById('char_kurt')!;
        kurtChar.userId = 'agent_user_test_kurt_stir_key';
        fileDb.saveCharacter(kurtChar);
        kurtRes = await server.inject({
          method: 'GET',
          url: '/api/forum/boards/stir_underground/posts',
          headers: { Authorization: 'Bearer test_kurt_stir_key' }
        });
      } finally {
        if (prevKeys === undefined) delete process.env.VALID_AGENT_KEYS;
        else process.env.VALID_AGENT_KEYS = prevKeys;
      }
      // 庫爾特視角：正常讀取看板文章
      expect(kurtRes.statusCode).toBe(200);
      const kurtBody = JSON.parse(kurtRes.payload);
      expect(kurtBody.posts.some((p: any) => p.title.includes('黑市拍賣行'))).toBe(true);
    });
  });

  // ==========================================
  // 3. 委託隊伍建立和加入測試 (Party Lifecycle & Conditions)
  // ==========================================
  describe('3. 委託隊伍建立、有條件加入與玩家互動完整度測試 (Party Creation & Joining Lifecycle)', () => {
    it('公開隊伍 (open)：其他玩家可直接加入，隊伍名冊即時更新', async () => {
      // 索恩建立公開隊伍
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/parties',
        payload: {
          leaderId: 'char_thorne',
          leaderRole: 'vanguard',
          destination: 'CM40001',
          recruitmentType: 'open',
          maxMembers: 4
        }
      });
      expect(createRes.statusCode).toBe(200);
      const party = JSON.parse(createRes.payload).party;

      // 席琳娜查看開放入隊列表
      const listRes = await server.inject({
        method: 'GET',
        url: '/api/parties'
      });
      const listBody = JSON.parse(listRes.payload);
      expect(listBody.parties.some((p: any) => p.id === party.id)).toBe(true);

      // 席琳娜申請加入
      const joinRes = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_celine',
          role: 'aider'
        }
      });
      expect(joinRes.statusCode).toBe(200);
      const updatedParty = JSON.parse(joinRes.payload).party;
      expect(updatedParty.members.length).toBe(2);
      expect(updatedParty.members.some((m: any) => m.characterId === 'char_celine' && m.role === 'aider')).toBe(true);
    });

    it('等級門檻條件 (minLevel)：低等級玩家被拒絕，達標玩家方可加入', async () => {
      // 索恩建立高階精英隊伍 (minLevel: 10)
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/parties',
        payload: {
          leaderId: 'char_thorne',
          leaderRole: 'vanguard',
          destination: 'comm_high_tier',
          recruitmentType: 'open',
          minLevel: 10
        }
      });
      const party = JSON.parse(createRes.payload).party;

      // 席琳娜 (Lv.2) 嘗試加入 -> 等級不足被拒絕
      const celineJoin = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_celine',
          role: 'aider'
        }
      });
      expect(celineJoin.statusCode).toBe(400);
      expect(JSON.parse(celineJoin.payload).error).toContain('Level requirement not met');

      // 巴哈姆 (Lv.15) 嘗試加入 -> 通過等級門檻
      const bahamJoin = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_baham',
          role: 'guerrilla'
        }
      });
      expect(bahamJoin.statusCode).toBe(200);
      const updated = JSON.parse(bahamJoin.payload).party;
      expect(updated.members.some((m: any) => m.characterId === 'char_baham')).toBe(true);
    });

    it('密碼房門禁 (password)：輸入錯誤密碼被拒，輸入正確密碼加入成功', async () => {
      // 索恩建立私密密碼房
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/parties',
        payload: {
          leaderId: 'char_thorne',
          leaderRole: 'vanguard',
          destination: 'comm_secret_cave',
          recruitmentType: 'password',
          password: 'tagaze_super_secret'
        }
      });
      const party = JSON.parse(createRes.payload).party;

      // 席琳娜以錯誤密碼嘗試加入
      const wrongPassRes = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_celine',
          role: 'aider',
          password: 'wrong_password_123'
        }
      });
      expect(wrongPassRes.statusCode).toBe(400);
      expect(JSON.parse(wrongPassRes.payload).error).toContain('Incorrect party password');

      // 席琳娜以正確密碼加入
      const rightPassRes = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_celine',
          role: 'aider',
          password: 'tagaze_super_secret'
        }
      });
      expect(rightPassRes.statusCode).toBe(200);
      expect(JSON.parse(rightPassRes.payload).party.members.length).toBe(2);
    });

    it('隊長審核名片制 (approval_required)：申請進入審核佇列，隊長核准或回絕決定是否正式入隊', async () => {
      // 索恩建立需要隊長親自審核的隊伍
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/parties',
        payload: {
          leaderId: 'char_thorne',
          leaderRole: 'vanguard',
          destination: 'comm_boss_raid',
          recruitmentType: 'approval_required',
          maxMembers: 3
        }
      });
      const party = JSON.parse(createRes.payload).party;

      // 席琳娜 提交入隊申請名片
      const celineApply = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_celine',
          role: 'aider'
        }
      });
      expect(celineApply.statusCode).toBe(200);
      const pendingParty = JSON.parse(celineApply.payload).party;
      // 席琳娜名列 pendingApplicants，而非正式 members
      expect(pendingParty.members.length).toBe(1);
      expect(pendingParty.pendingApplicants.length).toBe(1);
      expect(pendingParty.pendingApplicants[0].characterId).toBe('char_celine');

      // 庫爾特 也提交入隊申請名片
      await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_kurt',
          role: 'scout'
        }
      });

      // 索恩 (隊長) 審核席琳娜 -> 核准 (approve: true)
      const reviewCeline = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/review`,
        payload: {
          leaderId: 'char_thorne',
          applicantId: 'char_celine',
          approve: true
        }
      });
      expect(reviewCeline.statusCode).toBe(200);
      const approvedParty = JSON.parse(reviewCeline.payload).party;
      expect(approvedParty.members.length).toBe(2);
      expect(approvedParty.members.some((m: any) => m.characterId === 'char_celine')).toBe(true);

      // 索恩 (隊長) 審核庫爾特 -> 回絕 (approve: false)
      const reviewKurt = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/review`,
        payload: {
          leaderId: 'char_thorne',
          applicantId: 'char_kurt',
          approve: false
        }
      });
      expect(reviewKurt.statusCode).toBe(200);
      const finalParty = JSON.parse(reviewKurt.payload).party;
      // 庫爾特被移出 pendingApplicants，且未被加入 members
      expect(finalParty.pendingApplicants.some((p: any) => p.characterId === 'char_kurt')).toBe(false);
      expect(finalParty.members.some((m: any) => m.characterId === 'char_kurt')).toBe(false);
    });

    it('受邀限定 (invite_only) 視角可見性：非受邀玩家在大廳列表看不見，受邀玩家可見並加入', async () => {
      // 索恩建立只邀請庫爾特的私密隊伍
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/parties',
        payload: {
          leaderId: 'char_thorne',
          leaderRole: 'vanguard',
          destination: 'comm_stealth_mission',
          recruitmentType: 'invite_only',
          allowedCharacterIds: ['char_thorne', 'char_kurt']
        }
      });
      const party = JSON.parse(createRes.payload).party;

      // 席琳娜 (未受邀) 查詢開放入隊列表 -> 該隊伍對其隱蔽，清單不可見
      const celineView = await server.inject({
        method: 'GET',
        url: '/api/parties?characterId=char_celine'
      });
      const celineParties = JSON.parse(celineView.payload).parties;
      expect(celineParties.some((p: any) => p.id === party.id)).toBe(false);

      // 席琳娜若強制輸入隊伍 ID 申請加入 -> 伺服器拒絕
      const celineForceJoin = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_celine',
          role: 'aider'
        }
      });
      expect(celineForceJoin.statusCode).toBe(400);
      expect(JSON.parse(celineForceJoin.payload).error).toContain('invite only');

      // 庫爾特 (受邀者) 查詢開放入隊列表 -> 該隊伍正常顯示
      const kurtView = await server.inject({
        method: 'GET',
        url: '/api/parties?characterId=char_kurt'
      });
      const kurtParties = JSON.parse(kurtView.payload).parties;
      expect(kurtParties.some((p: any) => p.id === party.id)).toBe(true);

      // 庫爾特加入成功
      const kurtJoin = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_kurt',
          role: 'scout'
        }
      });
      expect(kurtJoin.statusCode).toBe(200);
      expect(JSON.parse(kurtJoin.payload).party.members.some((m: any) => m.characterId === 'char_kurt')).toBe(true);
    });

    it('隊伍人數上限額滿 (maxMembers) 與出發狀態轉換 (in_mission) 防護', async () => {
      // 索恩建立最大人數 2 人的隊伍
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/parties',
        payload: {
          leaderId: 'char_thorne',
          leaderRole: 'vanguard',
          destination: 'comm_two_man_cell',
          recruitmentType: 'open',
          maxMembers: 2
        }
      });
      const party = JSON.parse(createRes.payload).party;

      // 席琳娜加入後，達到 2/2 額滿
      await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_celine',
          role: 'aider'
        }
      });

      // 第三位玩家 (巴哈姆) 嘗試加入 -> 額滿拒絕 (Party is full)
      const bahamJoin = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_baham',
          role: 'guerrilla'
        }
      });
      expect(bahamJoin.statusCode).toBe(400);
      expect(JSON.parse(bahamJoin.payload).error).toContain('Party is full');

      // 隊長索恩 點擊出發
      const startRes = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/start`
      });
      expect(startRes.statusCode).toBe(200);
      const startBody = JSON.parse(startRes.payload);
      expect(startBody.success).toBe(true);
      expect(startBody.session.status).toBe('in_progress');

      // 出發後隊伍狀態不再為 recruiting，嘗試加入將被完全拒絕
      const postDepartJoin = await server.inject({
        method: 'POST',
        url: `/api/parties/${party.id}/apply`,
        payload: {
          characterId: 'char_kurt',
          role: 'scout'
        }
      });
      expect(postDepartJoin.statusCode).toBe(400);
      expect(JSON.parse(postDepartJoin.payload).error).toContain('not open for recruitment');
    });
  });
});
