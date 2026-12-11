# ADR 0002: Mobile UI Styling and Navigation Strategy

* Status: Accepted
* Date: 2026-08-10

## Context and Problem Statement
The TAGAZE application contains a dual-system UI: a 3-block text/parchment forum interface (`L1-L3`) and a 4-block game control dashboard (`R1-R4`). On mobile phone form factors (iOS/Android), displaying all 7 blocks side-by-side causes severe text compression and illegible UI.

## Decision Drivers
- High precision requirement for custom textures (parchment, embroidered bookmarks, amber borders).
- Mobile-first responsiveness for single-hand portrait usage.
- Performance optimization on native UI threads.

## Considered Options
1. Heavy component libraries (Tamagui, Paper, NativeBase)
2. Vanilla React Native `StyleSheet` with design tokens
3. Fixed side-by-side layout forced on portrait mobile

## Decision Outcome
Chosen Option: **Vanilla React Native `StyleSheet` with Tab/Drawer Responsive Navigation**.

### Positive Consequences
- Zero third-party UI framework overhead or styling conflicts.
- Complete control over design tokens (parchment colors, border styles, micro-animations).
- Responsive layout: Single-view Tab/Drawer switching on portrait mobile screens, with dual-panel side-by-side optional on tablets/landscape mode.
