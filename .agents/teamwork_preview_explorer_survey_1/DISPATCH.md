## 2026-08-27T01:52:13Z
Read d:/cykuan/geminiCLI/TAGAZE/.agents/ORIGINAL_REQUEST.md, d:/cykuan/geminiCLI/TAGAZE/AGENTS.md, and d:/cykuan/geminiCLI/TAGAZE/CONTEXT.md.
Your role is Survey Explorer 1: Store Architecture & Domain Extraction.
Working directory: d:/cykuan/geminiCLI/TAGAZE/.agents/teamwork_preview_explorer_survey_1.
You are read-only. Do not modify any source code files.
Investigate d:/cykuan/geminiCLI/TAGAZE/src/mobile/store/terminalStore.ts, src/domain/, and src/server/db/.

Your task:
1. Map the complete state structure of terminalStore.ts (1,379 lines). Identify every state property, method, interface, and helper.
2. Group all state and methods into the 6 required domain slices:
   - characterSlice.ts: character creation, race/origin, stat allocation, level calculation, character info.
   - storySlice.ts: quest acts, node navigation, dialogue/act states, event lock evaluations.
   - inventorySlice.ts: 13 canonical body slots, equipped items, inventory items, item granting/equipping.
   - partySlice.ts: recruitment boards, departure modes, 5-position expedition execution engine.
   - actionSlice.ts: town facilities, dynamic district NPCs, NPC service catalogs, blackboard visited states.
   - chatSlice.ts: multi-channel IRC communication, system event logger (logSystemEvent), NPC messages.
3. Identify cross-slice dependencies and shared state interactions (e.g. get() access across slices, action dispatching, reset state).
4. Identify any domain functions or static constants currently implemented directly in terminalStore.ts that should be delegated to pure functions in src/domain/ or data repos in src/server/db/.
5. Propose the Zustand slice creation pattern (e.g. StateCreator<TerminalStore, [], [], Slice>) ensuring that useTerminalStore thin facade (< 250 lines) combines them seamlessly with 100% type safety and reactive subscriptions.
6. Write your comprehensive survey report to d:/cykuan/geminiCLI/TAGAZE/.agents/teamwork_preview_explorer_survey_1/report.md and a summary in handoff.md. Include exact line numbers, method signatures, and property lists.
Report back via send_message when done.
