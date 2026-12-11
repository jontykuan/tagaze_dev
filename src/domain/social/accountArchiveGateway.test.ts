import { describe, it, expect } from 'vitest';
import { AccountArchiveGateway } from './accountArchiveGateway';

describe('AccountArchiveGateway (Slice 7 - Sight-based Instant Archive Unlock)', () => {
  it('unlocks newly sighted entity id and prevents duplicate entries', () => {
    const accountArchives = new Set<string>(['mob_sand_worm']);

    const updated = AccountArchiveGateway.registerSight(accountArchives, 'mob_sand_scorpion');
    expect(updated.has('mob_sand_scorpion')).toBe(true);
    expect(updated.size).toBe(2);

    // Registering duplicate does not mutate size
    const duplicate = AccountArchiveGateway.registerSight(updated, 'mob_sand_scorpion');
    expect(duplicate.size).toBe(2);
  });
});
