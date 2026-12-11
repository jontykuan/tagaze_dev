# ADR 0001: Use Expo for React Native Client Foundation

* Status: Accepted
* Date: 2026-08-10

## Context and Problem Statement
The TAGAZE client needs to target mobile platforms (iOS and Android). The user decided to move away from vanilla Web/HTML preview prototypes to a native mobile architecture while preserving all 14 pure TypeScript domain modules. The app requires 2.5D paperdoll rendering alongside complex parchment forum UI.

## Decision Drivers
- Need for native iOS/Android support.
- Preservation of existing `src/domain/` TypeScript logic without rewrite.
- Simplified WebGL integration via native graphics APIs (`expo-gl`).
- Over-The-Air (OTA) update capability for game balance and text tweaks.

## Considered Options
1. Bare React Native CLI
2. Expo (Managed Workflow)
3. Godot Engine

## Decision Outcome
Chosen Option: **Expo (Managed Workflow)**.

### Positive Consequences
- Native iOS and Android builds without maintaining complex native C++/Java build tools manually.
- Direct access to `@react-three/fiber` via `expo-gl` for rendering the 2.5D paperdoll.
- 100% code reuse of `src/domain/` TypeScript domain logic.

### Negative Consequences
- Slightly larger app bundle size compared to a hyper-minimal bare React Native app.
