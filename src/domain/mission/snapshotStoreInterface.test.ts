import { describe, it, expect, beforeEach } from 'vitest';
import { InMemorySnapshotStore, type ISnapshotStore } from './snapshotStoreInterface';

describe('InMemorySnapshotStore', () => {
  let store: ISnapshotStore<{ missionId: string; tick: number }>;

  beforeEach(() => {
    store = new InMemorySnapshotStore();
  });

  it('saves and retrieves snapshot by missionId', async () => {
    const snapshot = { missionId: 'ms_01', tick: 42 };
    await store.save('ms_01', snapshot);
    const result = await store.get('ms_01');
    expect(result).toEqual(snapshot);
  });

  it('returns undefined for unknown missionId', async () => {
    const result = await store.get('unknown_ms');
    expect(result).toBeUndefined();
  });

  it('deletes snapshot and returns undefined upon subsequent retrieval', async () => {
    await store.save('ms_02', { missionId: 'ms_02', tick: 10 });
    await store.delete('ms_02');
    const result = await store.get('ms_02');
    expect(result).toBeUndefined();
  });
});
