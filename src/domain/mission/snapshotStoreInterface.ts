export interface ISnapshotStore<T = unknown> {
  save(missionId: string, snapshot: T): Promise<void>;
  get(missionId: string): Promise<T | undefined>;
  delete(missionId: string): Promise<void>;
}

export class InMemorySnapshotStore<T = unknown> implements ISnapshotStore<T> {
  private readonly store = new Map<string, T>();

  async save(missionId: string, snapshot: T): Promise<void> {
    this.store.set(missionId, snapshot);
  }

  async get(missionId: string): Promise<T | undefined> {
    return this.store.get(missionId);
  }

  async delete(missionId: string): Promise<void> {
    this.store.delete(missionId);
  }
}
