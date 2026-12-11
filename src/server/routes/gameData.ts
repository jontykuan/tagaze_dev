import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { gameDataRepo } from '../db/repository';
import { RACE_PROFILES, ORIGIN_PROFILES } from '../../domain/character/character';
import { formatCompressedViewport } from '../../domain/viewport/viewportFormatter';
import { createActionGateMiddleware } from './actionGateMiddleware';

export const gameDataRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // 0. World Meta & Affordances (Semantic Guidance for AI & Players)
  fastify.get('/api/game/races', async () => {
    return {
      success: true,
      count: Object.keys(RACE_PROFILES).length,
      races: Object.entries(RACE_PROFILES).map(([key, profile]) => ({
        id: key,
        name: profile.name,
        description: profile.description,
        baseAttributes: profile.baseAttributes,
        proficiencyBonus: profile.proficiencyBonus,
        proficiencyCategory: profile.proficiencyCategory,
        chapter3SkillDirection: profile.chapter3SkillDirection
      }))
    };
  });

  fastify.get('/api/game/origins', async () => {
    return {
      success: true,
      count: Object.keys(ORIGIN_PROFILES).length,
      origins: Object.entries(ORIGIN_PROFILES).map(([key, profile]) => ({
        id: key,
        name: profile.name,
        openingNarrative: profile.openingNarrative
      }))
    };
  });

  fastify.get<{ Querystring: { location?: string; actId?: string } }>('/api/game/affordances', async (req) => {
    const location = req.query.location || 'ankala_city';
    return {
      success: true,
      currentLocation: location,
      semanticDescription: '你正身處於安迦羅聖都。此地為浩劫後最後的城邦要塞，分為上城區、下城區與城郊暗渠。',
      availableActions: [
        {
          action: 'visit_facility',
          target: 'blacksmith',
          label: '前往中央鍛造鋪',
          purpose: '由鍛造大師佛卡主持，提供裝備修理、重鑄強化與防具鍛造服事。'
        },
        {
          action: 'visit_facility',
          target: 'tavern',
          label: '前往公會酒館',
          purpose: '多多羅會長常駐之地，冒險者聚集交流、組隊招募與接洽公會委託。'
        },
        {
          action: 'visit_facility',
          target: 'training_ground',
          label: '前往衛隊訓練場',
          purpose: '城門衛兵與戰技導師駐守，可消耗經驗與銀幣研習各職業專屬戰技。'
        },
        {
          action: 'visit_facility',
          target: 'infirmary',
          label: '前往醫務所',
          purpose: '軍醫希魯魯與護理長貝加照看病患，求取解酒藥劑與生命治癒泉源。'
        },
        {
          action: 'read_bbs',
          endpoint: '/api/forum/boards',
          label: '閱讀公會看板',
          purpose: '瀏覽聖都情報公告、拍賣行競標與其他冒險者的留言（僅供閱讀）。'
        },
        {
          action: 'chat_irc',
          endpoint: '/api/chat/messages',
          label: '公開頻道路由發言',
          purpose: '與線上其他冒險者即時交流心得與戰術（冷卻時間 3 秒）。'
        }
      ]
    };
  });

  // 0.1 Semantic Scoped Action Gate Endpoint
  fastify.post<{ Body: { action: string; characterId?: string } }>(
    '/api/game/action',
    {
      preHandler: (req, reply, done) => {
        const allowedActions = [
          'tab:story', 'tab:action', 'tab:party', 'tab:forum',
          'facility:blacksmith', 'facility:tavern', 'facility:training_ground', 'facility:infirmary',
          'choose:1', 'choose:2'
        ];
        const middleware = createActionGateMiddleware({
          getAllowedActions: () => allowedActions,
          getViewport: (r) => formatCompressedViewport({
            statusText: `冒險者: ${r.body?.characterId || '預設'} | 狀態正常`,
            locationText: '聖都安迦羅 - 中央廣場',
            dialogueText: '無對話',
            ircLines: [],
            actionList: allowedActions
          })
        });
        middleware(req, reply, done);
      }
    },
    async (req) => {
      return {
        success: true,
        action: req.body.action,
        message: `[ACTION_EXECUTED] 動作 ${req.body.action} 執行完成。`
      };
    }
  );

  // 1. Acts Endpoints
  fastify.get('/api/game/acts', async (req, reply) => {
    const acts = await gameDataRepo.getAllActs();
    return { success: true, count: acts.length, acts };
  });

  fastify.get<{ Params: { actId: string } }>('/api/game/acts/:actId', async (req, reply) => {
    const act = await gameDataRepo.getActById(req.params.actId);
    if (!act) return reply.status(404).send({ success: false, message: 'Act not found' });
    return { success: true, act };
  });

  fastify.post<{ Body: { characterId: string; actId: string } }>('/api/game/acts/complete', async (req, reply) => {
    const { characterId, actId } = req.body || {};
    if (!characterId || !actId) {
      return reply.status(400).send({ success: false, message: 'Missing characterId or actId' });
    }
    const completed = await gameDataRepo.markActCompleted(characterId, actId);
    return { success: true, completedActs: completed };
  });

  // 2. Regions & Facilities
  fastify.get('/api/game/regions', async (req, reply) => {
    const regions = await gameDataRepo.getAllRegions();
    return { success: true, count: regions.length, regions };
  });

  fastify.get<{ Params: { regionId: string } }>('/api/game/regions/:regionId', async (req, reply) => {
    const region = await gameDataRepo.getRegionById(req.params.regionId);
    if (!region) return reply.status(404).send({ success: false, message: 'Region not found' });
    return { success: true, region };
  });

  fastify.get<{ Querystring: { regionId?: string } }>('/api/game/facilities', async (req, reply) => {
    const facilities = await gameDataRepo.getAllFacilities(req.query.regionId);
    return { success: true, count: facilities.length, facilities };
  });

  // 3. Commissions
  fastify.get<{ Querystring: { regionId?: string } }>('/api/game/commissions', async (req, reply) => {
    const commissions = await gameDataRepo.getAllCommissions(req.query.regionId);
    return { success: true, count: commissions.length, commissions };
  });

  // 4. Items, Shop & Inventory
  fastify.get('/api/game/items', async (req, reply) => {
    const items = await gameDataRepo.getAllItems();
    return { success: true, count: items.length, items };
  });

  fastify.get<{ Params: { characterId: string } }>('/api/game/inventory/:characterId', async (req, reply) => {
    const inventory = await gameDataRepo.getCharacterInventory(req.params.characterId);
    return { success: true, count: inventory.length, inventory };
  });

  fastify.post<{ Body: { characterId: string; itemId: string; quantity?: number } }>('/api/game/shop/buy', async (req, reply) => {
    const { characterId, itemId, quantity = 1 } = req.body || {};
    if (!characterId || !itemId) {
      return reply.status(400).send({ success: false, message: 'Missing parameters' });
    }
    const item = await gameDataRepo.getItemById(itemId);
    if (!item) return reply.status(404).send({ success: false, message: `[系統] 找不到 [${itemId}]。` });

    const record = await gameDataRepo.addItemToInventory(characterId, itemId, quantity);
    return { success: true, boughtItem: record, totalPrice: item.priceSilver * quantity };
  });

  // 5. Skills & Training
  fastify.get('/api/game/skills', async (req, reply) => {
    const skills = await gameDataRepo.getAllSkills();
    return { success: true, count: skills.length, skills };
  });

  fastify.post<{ Body: { characterId: string; skillId: string } }>('/api/game/skills/train', async (req, reply) => {
    const { characterId, skillId } = req.body || {};
    if (!characterId || !skillId) {
      return reply.status(400).send({ success: false, message: 'Missing parameters' });
    }
    const res = await gameDataRepo.trainSkill(characterId, skillId);
    return { success: res.success, message: res.message };
  });

  // 6. Side Quests
  fastify.get<{ Params: { characterId: string; questId: string } }>('/api/game/sidequests/:characterId/:questId', async (req, reply) => {
    const progress = await gameDataRepo.getSideQuestProgress(req.params.characterId, req.params.questId);
    return { success: true, progress };
  });

  fastify.post<{ Body: { characterId: string; questId: string; nextStage: number; variables?: Record<string, any> } }>('/api/game/sidequests/advance', async (req, reply) => {
    const { characterId, questId, nextStage, variables = {} } = req.body || {};
    if (!characterId || !questId) {
      return reply.status(400).send({ success: false, message: 'Missing parameters' });
    }

    const currentProg = await gameDataRepo.getSideQuestProgress(characterId, questId) || {
      characterId,
      questId,
      currentStage: 0,
      isCompleted: false,
      isPaused: false,
      status: 'ACTIVE',
      completedMilestones: [],
      variables: {},
      updatedAt: Date.now()
    };

    currentProg.currentStage = nextStage;
    currentProg.variables = { ...currentProg.variables, ...variables };
    currentProg.updatedAt = Date.now();

    await gameDataRepo.saveSideQuestProgress(characterId, currentProg);
    return { success: true, progress: currentProg };
  });

  // 7. Mails
  fastify.get<{ Params: { characterId: string } }>('/api/game/mails/:characterId', async (req, reply) => {
    const mails = await gameDataRepo.getMailsForCharacter(req.params.characterId);
    return { success: true, count: mails.length, mails };
  });

  fastify.post<{ Body: { characterId: string; mailId: string } }>('/api/game/mails/claim', async (req, reply) => {
    const { characterId, mailId } = req.body || {};
    if (!characterId || !mailId) {
      return reply.status(400).send({ success: false, message: 'Missing characterId or mailId' });
    }
    const result = await gameDataRepo.claimMailReward(characterId, mailId);
    if (!result.success) {
      return reply.status(400).send({ success: false, message: '[信箱] 信件不存在或附件已領取。' });
    }
    return { success: true, rewardSilver: result.rewardSilver, rewardItems: result.items };
  });
};
