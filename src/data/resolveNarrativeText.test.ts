import { describe, expect, it } from 'vitest';
import { resolveNarrativeText } from './resolveNarrativeText';

describe('resolveNarrativeText', () => {
  it('resolves tab, subtab, and item noun templates', () => {
    const input = '請前往 [{{tab:menu}}] -> [{{subtab:equip}}] 穿戴 [{{item:WP01001}}] 與 [{{item:AR04001}}]。';
    const output = resolveNarrativeText(input);
    expect(output).not.toContain('{{');
    expect(output).not.toContain('}}');
    expect(output).toContain('新兵短劍');
    expect(output).toContain('漫遊者長衫');
  });

  it('returns plain text unchanged', () => {
    expect(resolveNarrativeText('前往酒館')).toBe('前往酒館');
  });
});
