# ADR 0004: Quality-Guaranteed Asset Pipeline with Human-in-the-Loop

* Status: Accepted
* Date: 2026-08-10

## Context and Problem Statement
Previous development experienced failures where AI agents referenced assets or rendered UIs without first running external tools to generate physical, verified asset files. A strict pipeline is required to ensure game assets (textures, sprite sheets, UI frames) meet design standards before being integrated into the client application.

## Decision Drivers
- Guarantee physical file existence prior to UI component binding.
- Prevent broken UI buttons or missing sprite textures.
- Automated AI validation combined with mandatory Human-in-the-loop quality check.
- Historical logging of failed generation attempts to iteratively refine generation prompts/parameters.

## Pipeline Architecture (5-Stage Loop)

```mermaid
graph TD
    S1["1. Agent Ticket Creation"] --> S2["2. Execute Generation Script (npm run forge:assets)"]
    S2 --> S3{"3. AI Usability Inspection"}
    S3 -- Fail --> S45["4.5 Log Feedback & Failure Reason"]
    S45 --> S2
    S3 -- Pass --> S4{"4. Human Quality Review"}
    S4 -- Reject --> S45
    S4 -- Approve --> S5["5. Agent Import & Component Mounting"]
```

### Stage Details:
1. **Agent Ticket Creation**: Agent logs an explicit asset requirement ticket (`.scratch/assets/tickets/`) specifying target resolution, format, and anchor specs.
2. **Execute Generation Script**: Execute `npm run forge:assets --ticket=<id>` calling `agent-sprite-forge` / imagegen tool to output physical `.png` files.
3. **AI Usability Inspection**: Agent verifies dimensions, alpha channel, bounding box, and contrast. If failed, reject.
4. **Human Quality Review**: Approved AI assets are presented to the user via artifact preview for explicit approval/rejection.
5. **Feedback & Rejection Logging (4.5)**: Rejections from either AI (Stage 3) or Human (Stage 4) append entries to `.scratch/assets/rejection_log.json` to prevent recurring errors.
6. **Agent Import & Binding**: Approved assets are copied to `src/assets/mobile/` and mounted in Expo React Native components.

## Decision Outcome
Chosen Option: **5-Stage Quality-Guaranteed Pipeline with Feedback Logging**.
