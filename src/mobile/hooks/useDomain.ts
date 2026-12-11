import { useEffect, useState } from 'react';
import { DomainEventBus, DomainEventType, DomainEvent } from '../../domain/eventbus/eventBus';

// Singleton for MVP
export const globalEventBus = new DomainEventBus();

/**
 * Hook to subscribe to Domain EventBus and update React Native state.
 */
export function useDomainEvent<T>(eventName: DomainEventType): T | null {
  const [payload, setPayload] = useState<T | null>(null);

  useEffect(() => {
    const unsubscribe = globalEventBus.subscribe<T>(eventName, (event: DomainEvent<T>) => {
      setPayload(event.payload);
    });
    return () => unsubscribe();
  }, [eventName]);

  return payload;
}
