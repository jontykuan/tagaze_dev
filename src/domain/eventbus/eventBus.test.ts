import { describe, it, expect, vi } from 'vitest';
import { DomainEventBus } from './eventBus';

describe('Domain EventBus Integration (Issue 18)', () => {
  it('should emit and receive domain events', () => {
    const bus = new DomainEventBus();
    const listener = vi.fn();

    bus.subscribe('STORY_STEP_ADVANCED', listener);
    bus.emit('STORY_STEP_ADVANCED', { stepId: 'step_1', speaker: '希魯魯' });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0][0].payload).toEqual({ stepId: 'step_1', speaker: '希魯魯' });
  });

  it('should unsubscribe listener correctly', () => {
    const bus = new DomainEventBus();
    const listener = vi.fn();

    const unsubscribe = bus.subscribe('BATTLE_ACTION_TRIGGERED', listener);
    bus.emit('BATTLE_ACTION_TRIGGERED', { action: 'slash' });
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    bus.emit('BATTLE_ACTION_TRIGGERED', { action: 'slash' });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
