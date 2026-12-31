import type {
  TickContext,
  TickResult,
  PersonalScore,
  ParticipantPlan,
  JobRole
} from './types';
import type { SettlementTokenType } from '../pool/types';
import { SEEDED_ITEMS } from '../../data/items';
import { SEEDED_SKILLS } from '../../data/skills';
import { evaluateAutoConsumable } from '../item/autoConsumableEngine';
import {
  applySmoothMitigation,
  resolveParticipantDefense,
  resolveSpectrumCombatDamage
} from '../combat/itemAffixAdapter';
import {
  createTickSkillRuntimeState,
  dispatchParticipantSkills
} from '../mission/skillEffectDispatcher';

const ROLE_ATTACK_STAT: Record<JobRole, 'melee' | 'ranged' | 'magic'> = {
  vanguard: 'melee',
  guerrilla: 'ranged',
  aider: 'magic',
  rearguard: 'magic',
  support: 'magic'
};

export class TickPipeline {
  public static executeTick(context: TickContext): TickResult {
    const { tickIndex, pool, participants } = context;
    const logs: string[] = [];

    // Initialize personal score structures
    const personalScores: Record<string, PersonalScore> = {};
    for (const p of participants) {
      personalScores[p.characterId] = {
        characterId: p.characterId,
        name: p.name,
        tokensContributed: {},
        tokensExtracted: {},
        totalScore: 0,
        mpSpent: 0,
        hpLost: 0,
        skillsUsed: []
      };
    }

    const recordContribution = (charId: string, type: SettlementTokenType, count: number) => {
      pool.addSettlementToken(type, count);
      const score = personalScores[charId];
      if (score) {
        score.tokensContributed[type] = (score.tokensContributed[type] || 0) + count;
        score.totalScore += count * 10;
      }
    };

    const skillState = createTickSkillRuntimeState(pool, participants);
    const activeSkillsDb = context.skillsDb ?? SEEDED_SKILLS;
    for (const p of participants) {
      if (!p.equippedSkillIds || p.equippedSkillIds.length === 0) continue;
      const skillOutcome = dispatchParticipantSkills(p, activeSkillsDb, skillState);
      if (skillOutcome.logs.length > 0) {
        logs.push(...skillOutcome.logs);
      }
      if (skillOutcome.executedSkillIds.length > 0) {
        personalScores[p.characterId].skillsUsed.push(...skillOutcome.executedSkillIds);
      }
    }

    // ==========================================
    // STEP 1: 支援行動 (Support)
    // ==========================================
    const supportParticipants = participants.filter((p) => p.actions.includes('support'));
    for (const p of supportParticipants) {
      // Check negative environments to purify
      const negEnvs = pool.getNegativeEnvironmentTokens();
      if (negEnvs.length > 0 && p.mp >= 10) {
        const target = negEnvs[0];
        pool.removeToken(target.id);
        p.mp -= 10;
        personalScores[p.characterId].mpSpent += 10;
        personalScores[p.characterId].skillsUsed.push('淨化之風');
        recordContribution(p.characterId, 'mercy', 2);
        logs.push(`[支援] ${p.name} 施放了【淨化之風】，清除了環境負面狀態【${target.name}】，產出 2 枚【慈愛】標記。`);
      } else if (p.mp >= 5) {
        // Standard healing/buff contribution
        p.mp -= 5;
        personalScores[p.characterId].mpSpent += 5;
        personalScores[p.characterId].skillsUsed.push('治癒術');
        recordContribution(p.characterId, 'mercy', 1);
        logs.push(`[支援] ${p.name} 施放了【治癒術】穩定隊伍狀態，產出 1 枚【慈愛】標記。`);
      }
    }

    // ==========================================
    // STEP 2: 搜索行動 (Search)
    // ==========================================
    const searchParticipants = participants.filter((p) => p.actions.includes('search'));
    for (const p of searchParticipants) {
      // 1. Reveal initiative enemies -> turn into normal enemies (strip initiative)
      const initiativeEnemies = pool.getEnemies(true);
      if (initiativeEnemies.length > 0) {
        const target = initiativeEnemies[0];
        target.subType = 'enemy_normal';
        recordContribution(p.characterId, 'vigilance', 1);
        logs.push(`[搜索] ${p.name} 察覺了敵方先攻！卸除了【${target.name}】的先攻狀態，產出 1 枚【警醒】標記。`);
        continue;
      }

      // 2. Reveal whiteboards into resources or normal enemies
      const whiteboards = pool.getWhiteboards();
      if (whiteboards.length > 0) {
        const wb = whiteboards[0];
        pool.removeToken(wb.id);

        const isRare = p.stats.LUK >= 15 && Math.random() < 0.3;
        if (isRare) {
          pool.addToken({
            id: `res_rare_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            category: 'entity',
            subType: 'revealed_resource',
            name: '古代稀有遺物箱',
            isRare: true
          });
          recordContribution(p.characterId, 'greed', 2);
          logs.push(`[搜索] ${p.name} 發現了隱藏的【古代稀有遺物箱】！產出 2 枚【貪婪】標記。`);
        } else {
          pool.addToken({
            id: `res_normal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            category: 'entity',
            subType: 'revealed_resource',
            name: '赤雪草叢',
            isRare: false
          });
          recordContribution(p.characterId, 'vigilance', 1);
          logs.push(`[搜索] ${p.name} 探明了未知區域，發現了【赤雪草叢】，產出 1 枚【警醒】標記。`);
        }
      }
    }

    // ==========================================
    // STEP 3: 戰鬥行動 (Combat)
    // ==========================================
    // 1. Suffer unresolved initiative enemy damage
    const unstrippedInitiativeEnemies = pool.getEnemies(true);
    if (unstrippedInitiativeEnemies.length > 0) {
      const defaultTarget = participants.find((p) => p.role === 'vanguard') || participants[0];
      const taunter = skillState.tauntTargetId
        ? participants.find((p) => p.characterId === skillState.tauntTargetId)
        : undefined;
      const primaryTarget = taunter ?? defaultTarget;
      const guardInterceptor = skillState.guardInterceptorId
        ? participants.find((p) => p.characterId === skillState.guardInterceptorId)
        : undefined;

      const activeItemsDb = context.itemsDb ?? SEEDED_ITEMS;
      const itemById = new Map(activeItemsDb.map((it) => [it.id, it]));
      const resolveEquippedItems = (target: ParticipantPlan) =>
        (target.equippedItemIds ?? [])
          .map((id) => itemById.get(id))
          .filter((it): it is NonNullable<typeof it> => Boolean(it));

      const applyIncomingDamage = (target: ParticipantPlan, rawDamage: number): number => {
        const defProfile = resolveParticipantDefense(resolveEquippedItems(target));
        const mitigated = applySmoothMitigation(rawDamage, defProfile.def, 'physical');
        const currentShield = skillState.shieldPool[target.characterId] ?? 0;
        const absorbed = Math.min(currentShield, mitigated);
        skillState.shieldPool[target.characterId] = currentShield - absorbed;
        const remaining = Math.max(0, mitigated - absorbed);
        if (remaining > 0) {
          target.hp = Math.max(0, target.hp - remaining);
          personalScores[target.characterId].hpLost += remaining;
        }
        return remaining;
      };

      for (const enemy of unstrippedInitiativeEnemies) {
        if (skillState.controlledEnemyIds.has(enemy.id)) {
          logs.push(`[戰鬥] 敵人【${enemy.name}】受到牽制，無法發動先攻。`);
          continue;
        }
        const dmg = enemy.attackPower ?? enemy.damage ?? 10;
        if (guardInterceptor && guardInterceptor.characterId !== primaryTarget.characterId) {
          const redirected = Math.floor(dmg * 0.5);
          const remainder = dmg - redirected;
          const guardNet = applyIncomingDamage(guardInterceptor, redirected);
          const targetNet = applyIncomingDamage(primaryTarget, remainder);
          recordContribution(guardInterceptor.characterId, 'endurance', 2);
          logs.push(
            `[戰鬥] 敵人【${enemy.name}】發動先攻！${guardInterceptor.name} 援護攔截 ${redirected} 點（實損 ${guardNet}），${primaryTarget.name} 實損 ${targetNet}，產出 2 枚【忍耐】標記。`
          );
        } else {
          const netDmg = applyIncomingDamage(primaryTarget, dmg);
          recordContribution(primaryTarget.characterId, 'endurance', 2);
          logs.push(
            `[戰鬥] 敵人【${enemy.name}】發動先攻！${primaryTarget.name} 抵擋了 ${dmg} 點傷害（實損 ${netDmg}），產出 2 枚【忍耐】標記。`
          );
        }
      }
    }

    // 2. Player Active Combat Execution
    const combatParticipants = participants.filter((p) => p.actions.includes('combat'));
    const activeItemsDb = context.itemsDb ?? SEEDED_ITEMS;
    const itemById = new Map(activeItemsDb.map((it) => [it.id, it]));
    for (const p of combatParticipants) {
      const activeEnemies = pool.getEnemies(false);
      if (activeEnemies.length > 0) {
        const target = activeEnemies[0];
        const skillBonus = skillState.combatBonusByCharId[p.characterId] ?? 0;
        const baseAttack = Math.max(
          5,
          p.attackStats ? p.attackStats[ROLE_ATTACK_STAT[p.role]] : p.stats.STR * 1.5 + (p.stats.INT > 10 ? p.stats.INT : 0)
        );
        const equippedItems = (p.equippedItemIds ?? [])
          .map((id) => itemById.get(id))
          .filter((it): it is NonNullable<typeof it> => Boolean(it));
        const attackPower = resolveSpectrumCombatDamage({
          baseAttack,
          usePrecomputedAttack: Boolean(p.attackStats),
          role: p.role,
          stats: p.stats,
          equippedItems,
          targetDef: target.def ?? 0,
          targetMdef: target.mdef ?? 0,
          skillBonus
        });
        
        target.hp = (target.hp || 30) - attackPower;
        if (target.hp <= 0) {
          target.subType = 'enemy_defeated';
          recordContribution(p.characterId, 'might', 2);
          logs.push(`[戰鬥] ${p.name} 發動強攻，擊敗了【${target.name}】！產出 2 枚【強勢】標記。`);
        } else {
          logs.push(`[戰鬥] ${p.name} 攻擊了【${target.name}】造成 ${attackPower} 點傷害 (剩餘 HP: ${target.hp})。`);
        }
      }
    }

    // 3. Auto-Consumable Pouch Check (after combat damage)
    for (const p of participants) {
      if (!p.pouchItems || p.pouchItems.length === 0 || p.maxHp <= 0) continue;
      const availablePouchItems = p.pouchItems
        .filter((slot) => slot.quantity > 0)
        .map((slot) => SEEDED_ITEMS.find((it) => it.id === slot.itemId))
        .filter((it): it is NonNullable<typeof it> => Boolean(it));
      if (availablePouchItems.length === 0) continue;
      const autoRes = evaluateAutoConsumable(
        { currentHp: p.hp, maxHp: p.maxHp, hasDebuff: false },
        availablePouchItems
      );
      if (autoRes.triggered && autoRes.usedItemId) {
        const slot = p.pouchItems.find((s) => s.itemId === autoRes.usedItemId && s.quantity > 0);
        if (slot) {
          const heal = autoRes.healAmount ?? 0;
          const beforeHp = p.hp;
          p.hp = Math.min(p.maxHp, p.hp + heal);
          slot.quantity -= 1;
          const score = personalScores[p.characterId];
          if (score) {
            score.pouchItemsConsumed = score.pouchItemsConsumed ?? [];
            const existing = score.pouchItemsConsumed.find((c) => c.itemId === autoRes.usedItemId);
            if (existing) existing.quantity += 1;
            else score.pouchItemsConsumed.push({ itemId: autoRes.usedItemId, quantity: 1 });
          }
          const itemDef = availablePouchItems.find((it) => it.id === autoRes.usedItemId);
          logs.push(
            `[隨身欄] ${p.name} 自動使用【${itemDef?.name ?? autoRes.usedItemId}】，恢復 ${p.hp - beforeHp} HP（HP ${beforeHp} -> ${p.hp}，剩餘 ${slot.quantity}）。`
          );
        }
      }
    }

    // ==========================================
    // STEP 4: 作業行動 (Work)
    // ==========================================
    const workParticipants = participants.filter((p) => p.actions.includes('work'));
    for (const p of workParticipants) {
      // 1. Harvest revealed resources
      const resources = pool.getResources();
      if (resources.length > 0) {
        const res = resources[0];
        pool.removeToken(res.id);

        // Interference check from alive unengaged enemies
        const aliveEnemies = pool.getEnemies();
        const baseCount = (res.isRare ? 2 : 1) + skillState.workProgressBonus;
        const rawPenalty = aliveEnemies.length > 0 ? 1 : 0;
        const penalty = Math.max(0, rawPenalty - skillState.interferenceOffset);
        const finalCount = Math.max(1, baseCount - penalty);

        recordContribution(p.characterId, 'diligence', finalCount);
        logs.push(`[作業] ${p.name} 採集了【${res.name}】，產出 ${finalCount} 枚【勤勞】標記${penalty > 0 ? ' (受未清除敵人干擾扣減)' : ''}。`);
      }

      // 2. Harvest defeated enemies into spoils
      const defeatedEnemies = pool.getEntityTokens().filter((e) => e.subType === 'enemy_defeated');
      if (defeatedEnemies.length > 0) {
        const target = defeatedEnemies[0];
        pool.removeToken(target.id);
        recordContribution(p.characterId, 'harvest', 2);
        logs.push(`[作業] ${p.name} 處理了【${target.name}】的戰利品，產出 2 枚【豐收】標記！`);
      }
    }

    // ==========================================
    // STEP 5: 抽取與結算 (Draw & Extraction)
    // ==========================================
    const squadContribution: Record<SettlementTokenType, number> = {
      vigilance: pool.getSettlementCount('vigilance'),
      greed: pool.getSettlementCount('greed'),
      endurance: pool.getSettlementCount('endurance'),
      might: pool.getSettlementCount('might'),
      diligence: pool.getSettlementCount('diligence'),
      harvest: pool.getSettlementCount('harvest'),
      mercy: pool.getSettlementCount('mercy'),
      temperance: pool.getSettlementCount('temperance')
    };

    // Calculate personal extraction based on draw capacity
    for (const p of participants) {
      const score = personalScores[p.characterId];
      let capacityRemaining = p.drawCapacity;
      
      const settlementTokens = pool.getSettlementTokens();
      for (const st of settlementTokens) {
        if (capacityRemaining <= 0) break;
        const extracted = Math.min(st.count, capacityRemaining);
        if (extracted > 0) {
          score.tokensExtracted[st.subType] = (score.tokensExtracted[st.subType] || 0) + extracted;
          score.totalScore += extracted * 5;
          capacityRemaining -= extracted;
        }
      }
    }

    logs.push(`[Tick 結算] 第 ${tickIndex} 週期運算完成。全隊貢獻標記統計：強勢=${squadContribution.might}, 勤勞=${squadContribution.diligence}, 慈愛=${squadContribution.mercy}, 忍耐=${squadContribution.endurance}, 警醒=${squadContribution.vigilance}。`);

    return {
      tickIndex,
      pool,
      squadContribution,
      personalScores,
      logs
    };
  }
}
