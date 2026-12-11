# Agent Sprite Forge Integration Rules

## Core Purpose
Use the concepts and layout patterns from `agent-sprite-forge` (https://github.com/0x0funky/agent-sprite-forge) as an authoritative reference tool for generating game UI backgrounds, sprite sheets, paper doll anchors, and ambient lighting textures.

## Integration Protocols

1. **Background & Asset Generation Directive**:
   - For Forum Backgrounds: Render leather-bound desk surfaces, parchment paper layers, and top-right directional ambient light overlays.
   - For Game Panel Backgrounds: Render 2.5D RPG stage environments, top-left directional ambient spotlights, and region maps.
   - For Character & Equipment Sprites: Enforce 4-head tall proportions, expressionless stoic faces, fine-line painterly style, facing 45-degree bottom-left.

2. **2D RPG Maker Fallback Policy**:
   - If 2.5D asset rendering fails or degrades, gracefully degrade to 2D RPG Maker pixel art assets referenced from `https://www.aetherforgeai.com/en/free-assets/`.

3. **Anchoring & Pose Alignment**:
   - All sprite frames must align with `paperdoll_anchors.json` metadata (supporting Natural, Movement, Alert, 7 Attack variants, and Comic Dust-Cloud poses).
