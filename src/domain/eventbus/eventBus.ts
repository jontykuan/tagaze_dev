export type DomainEventType = 
  | 'STORY_STEP_ADVANCED'
  | 'MISSION_STATE_CHANGED'
  | 'BATTLE_ACTION_TRIGGERED'
  | 'CHARACTER_STAT_UPDATED'
  | 'FORUM_REPLY_POSTED';

export interface DomainEvent<T = unknown> {
  type: DomainEventType;
  payload: T;
  timestamp: number;
}

export type DomainEventListener<T = unknown> = (event: DomainEvent<T>) => void;

export class DomainEventBus {
  private listeners: Map<DomainEventType, Set<DomainEventListener>> = new Map();

  subscribe<T>(type: DomainEventType, listener: DomainEventListener<T>): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    const set = this.listeners.get(type)!;
    set.add(listener as DomainEventListener);

    return () => {
      set.delete(listener as DomainEventListener);
    };
  }

  emit<T>(type: DomainEventType, payload: T): void {
    const event: DomainEvent<T> = {
      type,
      payload,
      timestamp: Date.now()
    };
    const set = this.listeners.get(type);
    if (set) {
      set.forEach(listener => listener(event));
    }
  }

  clearAll(): void {
    this.listeners.clear();
  }
}
