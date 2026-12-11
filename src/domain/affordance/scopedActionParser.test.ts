import { describe, it, expect } from 'vitest';
import { parseScopedAction, ScopedActionNamespace } from './scopedActionParser';

describe('Slice 15: Scoped Action Syntax Parser', () => {
  it('successfully parses valid scoped action strings', () => {
    const action1 = parseScopedAction('choose:2');
    expect(action1).toEqual({ namespace: 'choose', target: '2', fullAction: 'choose:2' });

    const action2 = parseScopedAction('facility:blacksmith');
    expect(action2).toEqual({ namespace: 'facility', target: 'blacksmith', fullAction: 'facility:blacksmith' });

    const action3 = parseScopedAction('npc:foca:talk');
    expect(action3).toEqual({ namespace: 'npc', target: 'foca:talk', fullAction: 'npc:foca:talk' });

    const action4 = parseScopedAction('tab:party');
    expect(action4).toEqual({ namespace: 'tab', target: 'party', fullAction: 'tab:party' });

    const action5 = parseScopedAction('forum:board:announcements');
    expect(action5).toEqual({ namespace: 'forum', target: 'board:announcements', fullAction: 'forum:board:announcements' });
  });

  it('rejects malformed or unapproved action strings', () => {
    expect(parseScopedAction('malicious_hack_drop_table')).toBeNull();
    expect(parseScopedAction('')).toBeNull();
    expect(parseScopedAction('unknown:action')).toBeNull();
    expect(parseScopedAction(':empty_namespace')).toBeNull();
    expect(parseScopedAction('tab:')).toBeNull();
  });
});
