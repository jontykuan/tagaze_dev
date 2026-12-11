import { VNLine } from '../../data/suites/types';
import { evaluateEventLock, EventLockEvaluationResult, EventBlackboardContext } from '../event/eventLock';

export class VNEventLockGateway {
  public static evaluateLineLock(line: VNLine, ctx: Partial<EventBlackboardContext>): EventLockEvaluationResult {
    return !line.eventLock ? { isLocked: false } : evaluateEventLock(line.eventLock, ctx);
  }

  public static canAdvanceLine(line: VNLine, ctx: Partial<EventBlackboardContext>): boolean {
    return !this.evaluateLineLock(line, ctx).isLocked;
  }
}
