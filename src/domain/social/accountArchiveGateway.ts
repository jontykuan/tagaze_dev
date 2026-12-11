export class AccountArchiveGateway {
  public static registerSight(current: Set<string>, entityId: string): Set<string> {
    const next = new Set<string>(current);
    next.add(entityId);
    return next;
  }
}
