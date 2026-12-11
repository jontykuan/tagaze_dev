# ADR 0003: Domain State Binding via Custom Hooks

* Status: Accepted
* Date: 2026-08-10

## Context and Problem Statement
React Native components need to reflect real-time changes in game state (e.g. paperdoll pose changes, story progression, 15-minute tick mission updates) emitted by the decoupled domain layer (`src/domain/`). We need a binding mechanism that connects React Native UI rendering lifecycle with our `DomainEventBus`.

## Decision Drivers
- Avoid state duplication between React components and `src/domain/` domain managers.
- Keep `src/domain/` as the single source of truth (SSOT).
- Minimize third-party state library dependencies (avoiding Redux/Zustand bloat).

## Considered Options
1. Redux Toolkit / Zustand store mirroring domain state
2. Direct subscription via custom React Hooks (`useDomainEvent`, `usePaperDollState`)
3. Manual React `setState` props drilling through all components

## Decision Outcome
Chosen Option: **Direct Subscription via Custom React Hooks**.

### Positive Consequences
- Zero state duplication: domain managers remain the sole state authority.
- Clean component code: UI components subscribe to specific events via clean hooks.
- Easy to unit test hooks and components independently.
