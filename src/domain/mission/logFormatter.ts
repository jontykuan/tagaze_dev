import type { MissionLogEvent } from './missionLogEvent';
import { SETTLEMENT_MARK_DISPLAY } from './types';
import type { SettlementMarks } from './types';

export class GenericLogFormatter {
  public static format(event: MissionLogEvent): string {
    const markEntry = event.marksGained ? Object.entries(event.marksGained)[0] : null;
    const markCount = markEntry ? markEntry[1] : 1;
    const markKey = markEntry ? (markEntry[0] as keyof SettlementMarks) : null;
    const markLabel = markKey ? (SETTLEMENT_MARK_DISPLAY[markKey] || markKey) : '';

    switch (event.type) {
      case 'COMBAT_ATTACK':
        return `[戰鬥技能] [${event.actorName}] 發動重創戰術擊中【${event.targetName}】造成 ${event.damage} 傷害！產出 ${markCount} 枚【${markLabel}】標記。`;
      case 'SUPPORT_HEAL':
        return `[支援] [${event.actorName}] 施放【急救包紮】為【${event.targetName}】恢復 ${event.healAmount} HP！產出 ${markCount} 枚【${markLabel}】標記。`;
      case 'SEARCH_STRIP_INITIATIVE':
        return `[搜索] [${event.actorName}] 發動【尋敵洞察】成功卸除 ${event.damage} 隻敵對先攻狀態！產出 ${markCount} 枚【${markLabel}】標記。`;
      case 'SEARCH_REVEAL':
        return `[搜索揭開] [${event.actorName}] 撥開迷霧，揭示隱藏敵對【${event.targetName}】！`;
      case 'COMBAT_PREEMPTIVE':
        return `[戰鬥先攻] 敵對【${event.actorName}】趁隙發動先攻突襲！【${event.targetName}】(前衛防線) 承受 ${event.damage} 傷害 (護甲吸收 ${event.absorbedDamage})，產出 ${markCount} 枚【${markLabel}】標記。`;
      case 'WORK_HARVEST':
        if (event.marksGained?.harvest) {
          return `[作業技能] [${event.actorName}] 發動精煉採集技能，取得素材並將 1 枚勤勞標記升級轉化為【豐收】標記！`;
        }
        return `[作業採集] [${event.actorName}] 順利完成${event.detail || '常規作業採集'}，產出 ${markCount} 枚【${markLabel}】標記！`;
      default:
        return `[${event.type}] [${event.actorName}] ${event.detail || ''}`;
    }
  }
}
