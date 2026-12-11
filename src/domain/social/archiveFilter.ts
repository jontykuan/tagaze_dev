export interface ArchiveEntry {
  id: string;
  name: string;
  category: string;
}

export class ArchiveFilter {
  public static filterVisible<T extends ArchiveEntry>(items: T[], unlockedIds: Set<string>): T[] {
    return items.filter(item => unlockedIds.has(item.id));
  }
}
