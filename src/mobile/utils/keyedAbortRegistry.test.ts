import { describe, it, expect } from 'vitest';
import { KeyedAbortRegistry } from './keyedAbortRegistry';

describe('Slice 27: Keyed AbortController Lifecycle Registry', () => {
  it('aborts previous controller when new controller registered under same key', () => {
    const registry = new KeyedAbortRegistry();
    const ctrl1 = new AbortController();
    const ctrl2 = new AbortController();

    registry.register('sync_char', ctrl1);
    expect(ctrl1.signal.aborted).toBe(false);

    registry.register('sync_char', ctrl2);
    expect(ctrl1.signal.aborted).toBe(true);
    expect(ctrl2.signal.aborted).toBe(false);
  });

  it('keeps different keys completely independent', () => {
    const registry = new KeyedAbortRegistry();
    const ctrlChar = new AbortController();
    const ctrlChat = new AbortController();

    registry.register('sync_char', ctrlChar);
    registry.register('fetch_chat', ctrlChat);

    expect(ctrlChar.signal.aborted).toBe(false);
    expect(ctrlChat.signal.aborted).toBe(false);
  });

  it('clears registration cleanly if current controller finishes', () => {
    const registry = new KeyedAbortRegistry();
    const ctrl = new AbortController();

    registry.register('sync_char', ctrl);
    registry.clear('sync_char', ctrl);

    expect(registry.get('sync_char')).toBeUndefined();
  });
});
